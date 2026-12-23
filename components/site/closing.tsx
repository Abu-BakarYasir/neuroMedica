import Image from "next/image";
import Link from "next/link";
import { LOG_IN, SIGN_UP } from "@/lib/site/config";

export function Closing() {
  return (
    <section className="cl">
      <div className="rev">
        <Image className="p" src="/site/art-film.webp" alt="" fill sizes="(max-width: 1290px) 100vw, 1240px" />
        <div className="cb">
          <h2>
            Try it on a case <em>you know</em>
          </h2>
          <p>Make your own reading first. Then see whether NeuroMedica looked where you did.</p>
          <div>
            <Link className="btn k" href={SIGN_UP}>
              Create account
            </Link>
            <Link className="btn" href={LOG_IN}>
              Log in
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
