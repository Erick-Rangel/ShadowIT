import Papa from "papaparse";
export function save(rows, name) {
  const url = URL.createObjectURL(
    new Blob(["\ufeff" + Papa.unparse(rows)], {
      type: "text/csv;charset=utf-8",
    }),
  );
  const a = document.createElement("a");
  a.href = url;
  a.download = name + ".csv";
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
