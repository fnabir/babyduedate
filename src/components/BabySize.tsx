import Image from "next/image";
import { babySize } from "@/libs/babySize";
import { estimateBabySize } from "@/libs/babySizeEstimate";

interface BabySizeProps {
  week: number;
  days?: number;
}

export const BabySize = ({ week, days = 0 }: BabySizeProps) => {
  const data = babySize[week];
  const dataPrev = week > 1 ? babySize[week - 1] : null;
  const dataNext = week < 40 ? babySize[week + 1] : null;
  const estimate = estimateBabySize(week, days);
  if (!data || !estimate) return null;

  const iconSrc = `/icons/${data.comparison.toLowerCase().replace(/\s+/g, "-")}.png`;
  const rows = [
    { label: "Previous week", week: week - 1, size: dataPrev },
    { label: "Current week", week, size: data },
    { label: "Next week", week: week + 1, size: dataNext },
  ];

  return (
    <section
      aria-labelledby="baby-size-title"
      aria-live="polite"
      className="p-4 border rounded-2xl bg-surface shadow-sm"
    >
      <h2
        id="baby-size-title"
        className="text-lg font-semibold font-display mb-3 text-center text-muted"
      >
        Baby Size <br />{" "}
        <span id="baby-size-days" className="text-2xl text-ink">
          {week} weeks {days} {days === 1 ? "day" : "days"}
        </span>
      </h2>

      <div className="grid md:grid-cols-2 gap-4 place-items-center font-display">
        <p
          className="w-full rounded-xl border p-4 flex flex-col items-center bg-canvas"
          aria-label={`Baby length is ${estimate.length_cm} centimeters`}
        >
          <span className="block text-muted font-medium">Length</span>
          <span className="text-2xl font-bold">{estimate.length_cm} cm</span>
        </p>
        <p
          className="w-full rounded-xl border p-4 flex flex-col items-center bg-canvas"
          aria-label={`Baby weight is ${estimate.weight_g} grams`}
        >
          <span className="block text-muted font-medium">Weight</span>
          <span className="text-2xl font-bold">{estimate.weight_g} g</span>
        </p>
        <div
          className="w-full h-full rounded-xl border p-4 flex flex-col items-center justify-between bg-canvas"
          aria-label={`Development description: ${data.description}`}
        >
          <span className="block text-muted mb-2">Development</span>
          <p className="flex flex-col items-center">
            {dataPrev && (
              <span className="text-base font-semibold bg-linear-to-t to-muted/50 from-ink bg-clip-text text-transparent">
                {dataPrev?.description}
              </span>
            )}
            <span className="text-lg font-semibold">{data.description}</span>
            {dataNext && (
              <span className="text-base font-semibold bg-linear-to-b to-muted/50 from-ink bg-clip-text text-transparent">
                {dataNext?.description}
              </span>
            )}
          </p>
        </div>
        <div className="w-full h-full rounded-xl border p-4 flex flex-col items-center justify-between bg-canvas gap-3">
          <p className="text-muted font-medium">Size Comparison</p>
          <Image
            src={iconSrc}
            alt={data.comparison}
            className="w-16 h-16"
            width={64}
            height={64}
          />
          <p
            className="font-display text-lg font-semibold flex flex-col items-center"
            aria-label={`Baby is about the size of a ${data.comparison}`}
          >
            <span>{data.comparison}</span>
            {dataNext && (
              <span className="text-base font-semibold bg-linear-to-b to-muted/50 from-ink bg-clip-text text-transparent">
                {dataNext?.comparison}
              </span>
            )}
          </p>
        </div>
      </div>

      <div className="mt-5 overflow-x-auto">
        <table className="font-display w-full text-sm text-center">
          <caption className="mb-2 text-lg underline underline-offset-4 font-semibold">
            Weekly Size Reference
          </caption>
          <thead>
            <tr className="border-b text-muted">
              <th scope="col" className="py-2 pr-3">
                Period
              </th>
              <th scope="col" className="py-2 pr-3">
                Age
              </th>
              <th scope="col" className="py-2 pr-3">
                Length
              </th>
              <th scope="col" className="py-2">
                Weight
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map(
              (row) =>
                row.size && (
                  <tr
                    key={row.week}
                    className={`border-b last:border-b-0 ${row.week === week ? "font-semibold" : "text-muted"}`}
                  >
                    <th scope="row" className="py-2 pr-3">
                      {row.label}
                    </th>
                    <td className="py-2 pr-3 whitespace-nowrap">
                      Week {row.week}
                    </td>
                    <td className="py-2 pr-3">{row.size.length_cm} cm</td>
                    <td className="py-2">{row.size.weight_g} g</td>
                  </tr>
                ),
            )}
          </tbody>
        </table>
      </div>

      <p className="mt-4 text-sm text-muted leading-relaxed">
        Daily sizes are interpolated estimates from weekly reference values. At
        week 40, the last available weekly value is shown. Fetal size values are
        based on{" "}
        <a
          href="https://obgyn.onlinelibrary.wiley.com/doi/full/10.1002/uog.17347"
          className="text-ink underline hover:text-sky-500 transition-all"
          target="_blank"
          rel="noopener noreferrer"
        >
          WHO INTERGROWTH-21st and Hadlock median
        </a>{" "}
        growth charts.
        <br />
        Every pregnancy is unique, and actual fetal size may differ
        significantly. This information is a general visual guide to fetal
        growth. It is not a substitute for professional medical advice,
        diagnosis, or ultrasound evaluation. For any concerns about fetal growth
        or pregnancy health, please consult your midwife, GP, or obstetrician.
      </p>
    </section>
  );
};

export default BabySize;
