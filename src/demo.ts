export const demo = () => ({
  name: "Fresamento • Demonstração",
  demo: true,
  rows: Array.from({ length: 48 }, (_, i) => {
    const k = Math.floor(i / 12),
      run = (i % 12) + 1;
    return [
      "E-0" + (k + 1),
      String(run),
      [16, 32].includes(i)
        ? ""
        : (
            0.025 +
            run * [0.034, 0.019, 0.026, 0.012][k] +
            Math.sin(run * 1.5 + k) * 0.014
          ).toFixed(3),
      "mm",
      k < 2 ? "Aço" : "Alumínio",
      k % 2 ? "0.8" : "1.2",
      k % 2 ? "0.15" : "0.25",
    ];
  }),
});
export type Base = ReturnType<typeof demo>;
