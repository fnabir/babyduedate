import { render, screen, within } from "@testing-library/react";
import { BabySize } from "./BabySize";
import { babySize } from "@/libs/babySize";
import { estimateBabySize } from "@/libs/babySizeEstimate";

const supportedWeeks = Object.keys(babySize)
  .map(Number)
  .sort((a, b) => a - b);
const firstSupportedWeek = supportedWeeks[0];
const lastSupportedWeek = supportedWeeks[supportedWeeks.length - 1];

const getBabySizeValue = () => document.getElementById("baby-size-days");

describe("BabySize", () => {
  it("renders size details for a supported week", () => {
    render(<BabySize week={12} />);

    expect(getBabySizeValue()).toHaveTextContent("12 weeks 0 days");
  });

  it("shows the daily estimate and weekly reference values separately", () => {
    render(<BabySize week={21} days={5} />);
    expect(getBabySizeValue()).toHaveTextContent("21 weeks 5 days");
    const estimate = estimateBabySize(21, 5)!;
    expect(
      screen.getByLabelText(`Baby length is ${estimate.length_cm} centimeters`),
    ).toHaveTextContent(`${estimate.length_cm} cm`);
    expect(
      screen.getByLabelText(`Baby weight is ${estimate.weight_g} grams`),
    ).toHaveTextContent(`${estimate.weight_g} g`);
    for (const [label, week] of [
      ["Previous week", 20],
      ["Current week", 21],
      ["Next week", 22],
    ] as const) {
      const row = screen.getByRole("row", {
        name: new RegExp(`${label} Week ${week} `, "i"),
      });
      expect(
        within(row).getByText(`${babySize[week].length_cm} cm`),
      ).toBeInTheDocument();
      expect(
        within(row).getByText(`${babySize[week].weight_g} g`),
      ).toBeInTheDocument();
    }
  });

  it("uses the singular day in the size text", () => {
    render(<BabySize week={21} days={1} />);
    expect(getBabySizeValue()).toHaveTextContent("21 weeks 1 day");
  });

  it("omits unavailable reference weeks at the boundaries", () => {
    const { rerender } = render(
      <BabySize week={firstSupportedWeek} days={3} />,
    );
    expect(
      screen.queryByRole("rowheader", { name: "Previous week" }),
    ).not.toBeInTheDocument();
    rerender(<BabySize week={lastSupportedWeek} days={3} />);
    expect(
      screen.queryByRole("rowheader", { name: "Next week" }),
    ).not.toBeInTheDocument();
  });

  it("does not crash or render size details for week below 4", () => {
    const { container } = render(<BabySize week={firstSupportedWeek - 1} />);
    expect(container.firstChild).toBeNull();
  });

  it("does not crash or render size details for week above 40", () => {
    const { container } = render(<BabySize week={lastSupportedWeek + 1} />);

    expect(container.firstChild).toBeNull();
  });

  it.each(supportedWeeks)(
    "shows all size details including image for supported week %i",
    (week) => {
      render(<BabySize week={week} />);

      const data = babySize[week];
      expect(data).toBeDefined();

      const lengthElement = screen.getByLabelText(
        new RegExp(`Baby length is ${data.length_cm} centimeters`, "i"),
      );

      expect(lengthElement).toHaveTextContent(`${data.length_cm} cm`);
      expect(
        screen.getByLabelText(
          new RegExp(`Baby weight is ${data.weight_g} grams`, "i"),
        ),
      ).toHaveTextContent(`${data.weight_g} g`);
      expect(
        screen.getByLabelText(
          new RegExp(`Development description: ${data.description}`, "i"),
        ),
      ).toHaveTextContent(data.description);
      expect(
        screen.getByLabelText(
          new RegExp(`Baby is about the size of a ${data.comparison}`, "i"),
        ),
      ).toHaveTextContent(data.comparison);

      const img = screen.getByRole("img", { name: data.comparison });
      const expectedSlug = data.comparison.toLowerCase().replace(/\s+/g, "-");
      const expectedSrc = `/icons/${expectedSlug}.png`;
      expect(img).toHaveAttribute(
        "src",
        expect.stringContaining(`url=${encodeURIComponent(expectedSrc)}`),
      );
    },
  );

  it("has week coverage for every week from first to last supported week", () => {
    const allWeeksInRange = Array.from(
      { length: lastSupportedWeek - firstSupportedWeek + 1 },
      (_, i) => firstSupportedWeek + i,
    );

    expect(supportedWeeks).toEqual(allWeeksInRange);
  });
});
