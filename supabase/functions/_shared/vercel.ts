// The Vercel REST API, used by publish, preview and deploy-status.
//
// Why not deploy hooks: a deploy hook only exists on a git-connected project,
// and this one is not — the site is deployed from the maintainer's machine with
// the Vercel CLI. So publish/preview cannot "trigger a build" the way a hook
// would. What they can do is ask Vercel to rebuild the *source of an existing
// deployment* (POST /v13/deployments with `deploymentId`), which re-runs the
// build — including `prebuild`, which fetches the newly published snapshot —
// and therefore puts new content live. It does not ship new *code*: the source
// is whatever was last uploaded, so a code change still needs `vercel --prod`.

export type VercelTarget = "production" | "preview";

/** A deployment as the v6 list endpoint returns it. */
export type Deployment = {
  uid?: string;
  name?: string;
  url?: string;
  readyState?: string;
  createdAt?: number;
};

export type Result<T> = { ok: true; value: T } | { ok: false; error: string; status: number };

function config(): Result<{ token: string; projectId: string; team: string }> {
  const token = Deno.env.get("VERCEL_TOKEN");
  const projectId = Deno.env.get("VERCEL_PROJECT_ID");
  if (!token || !projectId) return { ok: false, error: "vercel not configured", status: 500 };
  const teamId = Deno.env.get("VERCEL_TEAM_ID");
  // teamId is required for a project owned by a team and rejected as unknown
  // for a personal one, so it is only appended when the secret is set.
  return { ok: true, value: { token, projectId, team: teamId ? `&teamId=${encodeURIComponent(teamId)}` : "" } };
}

/** The newest deployment for a target, or null if the project has none yet. */
export async function latestDeployment(target: VercelTarget): Promise<Result<Deployment | null>> {
  const cfg = config();
  if (!cfg.ok) return cfg;
  const { token, projectId, team } = cfg.value;
  const q = `projectId=${encodeURIComponent(projectId)}&target=${target}&limit=1${team}`;
  const res = await fetch(`https://api.vercel.com/v6/deployments?${q}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) return { ok: false, error: `vercel ${res.status}`, status: 502 };
  const { deployments } = (await res.json().catch(() => ({}))) as { deployments?: Deployment[] };
  return { ok: true, value: deployments?.[0] ?? null };
}

/**
 * Rebuild the source of the target's most recent deployment into a new one.
 * Returns the new deployment's id, which is what deploy-status then polls.
 */
export async function redeploy(target: VercelTarget): Promise<Result<string>> {
  const cfg = config();
  if (!cfg.ok) return cfg;
  const { token, team } = cfg.value;

  const latest = await latestDeployment(target);
  if (!latest.ok) return latest;
  const previous = latest.value;
  // Nothing to copy: the maintainer has to deploy this target once from the CLI
  // (`vercel` for preview, `vercel --prod` for production) before the dashboard
  // can redeploy it.
  if (!previous?.uid || !previous.name) {
    return { ok: false, error: `no ${target} deployment to redeploy`, status: 409 };
  }

  const res = await fetch(`https://api.vercel.com/v13/deployments?forceNew=1${team}`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "content-type": "application/json" },
    body: JSON.stringify({ name: previous.name, deploymentId: previous.uid, target }),
  });
  if (!res.ok) return { ok: false, error: `vercel ${res.status}`, status: 502 };
  const created = (await res.json().catch(() => ({}))) as { id?: string; uid?: string };
  const id = created.id ?? created.uid;
  if (!id) return { ok: false, error: "vercel returned no deployment id", status: 502 };
  return { ok: true, value: id };
}
