import { gram } from "@/data/catalog";
import { Photo } from "../Photo";
import { Rail } from "../Rail";

export function Gram() {
  return (
    <section className="py-8">
      <h2 className="text-center font-display text-xl font-bold md:text-2xl">Inspiration for your next tee</h2>
      <p className="mt-1 px-4 text-center">Printed one? Tag it #FashionistaEngine.</p>
      <div className="mx-auto mt-5 max-w-[1425px]">
        <Rail label="Ideas by occasion" className="gap-3.5 px-4 [scroll-padding-inline:16px] md:px-16 md:[scroll-padding-inline:64px]">
          {gram.map((g) => (
            <li key={g.tag} className="w-[58vw] max-w-[260px] md:w-[calc((100%-56px)/5)] md:min-w-[210px]">
              <div className="relative aspect-[500/555] overflow-hidden rounded-xl bg-mist">
                <Photo photo={g.photo} sizes="(min-width: 768px) 260px, 58vw" />
              </div>
              <p className="mt-2.5 font-medium">{g.tag}</p>
            </li>
          ))}
        </Rail>
      </div>
    </section>
  );
}
