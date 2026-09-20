import { Rich } from "./Rich";

/* Every rich content field renders through this: plain text passes straight
   through, anything carrying the rich subset (a newline, a link, bold) goes
   through <Rich>. Neither this nor Rich imports the content layer, so both are
   safe to render from a client component. */
export const Text = ({ s }: { s: string }) => (/\n|\[|\*\*/.test(s) ? <Rich text={s} /> : <>{s}</>);
