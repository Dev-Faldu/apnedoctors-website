// In-memory stand-in for the service-role client, used by `deno test` when
// TEST_STUB=1 so the enquiry function can be exercised without a database.
// It implements only what `enquiry` touches: enquiries.insert and the
// bump_rate_limit RPC (an incrementing count per hash + window).

type Result<T> = { data: T; error: { message: string } | null };

const counts = new Map<string, number>();

/** Rows the stub has "inserted"; tests read this to assert what was stored. */
export const stubRows: Array<{ table: string; row: Record<string, unknown> }> = [];

export function resetStub() {
  counts.clear();
  stubRows.length = 0;
}

export function stubClient() {
  return {
    from(table: string) {
      return {
        insert(row: Record<string, unknown>): Promise<Result<null>> {
          if (table !== "enquiries") {
            return Promise.resolve({ data: null, error: { message: `stub: no table ${table}` } });
          }
          stubRows.push({ table, row });
          return Promise.resolve({ data: null, error: null });
        },
      };
    },
    rpc(fn: string, args: Record<string, unknown>): Promise<Result<number | null>> {
      if (fn !== "bump_rate_limit") {
        return Promise.resolve({ data: null, error: { message: `stub: no rpc ${fn}` } });
      }
      const key = `${args.p_hash}|${args.p_window}`;
      const n = (counts.get(key) ?? 0) + 1;
      counts.set(key, n);
      return Promise.resolve({ data: n, error: null });
    },
  };
}
