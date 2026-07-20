import { FileBlob, SpreadsheetFile } from "@oai/artifact-tool";

const inputPath = "/Users/nexzir/Code/Java/Qiming-IntelliLearn/outputs/course-detail-template/课程详情导入模板.xlsx";
const workbook = await SpreadsheetFile.importXlsx(await FileBlob.load(inputPath));

const table = await workbook.inspect({
  kind: "table",
  range: "课程详情!A1:C11",
  include: "values",
  tableMaxRows: 12,
  tableMaxCols: 4,
});
console.log(table.ndjson);

const errors = await workbook.inspect({
  kind: "match",
  searchTerm: "#REF!|#DIV/0!|#VALUE!|#NAME\\?|#N/A",
  options: { useRegex: true, maxResults: 100 },
  summary: "formula error scan",
});
console.log(errors.ndjson);

await workbook.render({ sheetName: "课程详情", range: "A1:C11", scale: 2 });
