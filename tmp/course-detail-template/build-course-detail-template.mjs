import fs from "node:fs/promises";
import { SpreadsheetFile, Workbook } from "@oai/artifact-tool";

const outputPath = "/Users/nexzir/Code/Java/Qiming-IntelliLearn/outputs/course-detail-template/课程详情导入模板.xlsx";

const rows = [
  ["阶段", "第几天", "课程内容"],
  ["基础入门", 1, "开班导学；开发环境搭建；课程学习方式说明"],
  ["基础入门", 2, "变量、数据类型、运算符与流程控制"],
  ["基础入门", 3, "函数、模块化编程与常用标准库"],
  ["核心进阶", 4, "面向对象编程；类、对象、继承与封装"],
  ["核心进阶", 5, "异常处理、文件读写与日志基础"],
  ["数据库实战", 6, "MySQL 基础；表设计、增删改查与索引入门"],
  ["数据库实战", 7, "数据库事务、关联查询与简单性能优化"],
  ["项目实战", 8, "接口设计；业务分层；完成用户与课程基础接口"],
  ["项目实战", 9, "文件上传、权限控制与业务异常处理"],
  ["项目实战", 10, "综合项目验收；代码复盘；后续学习规划"]
];

const workbook = Workbook.create();
const sheet = workbook.worksheets.add("课程详情");

sheet.getRange("A1:C11").values = rows;

sheet.getRange("A1:C1").format.fill.color = "#1F4E79";
sheet.getRange("A1:C1").format.font = { color: "#FFFFFF", bold: true };
sheet.getRange("A1:C11").format.setFont({ name: "Microsoft YaHei", size: 11 });
sheet.getRange("A1:C11").format.borders = { preset: "all", style: "thin", color: "#D9E2F3" };
sheet.getRange("A2:C11").format.verticalAlignment = "top";
sheet.getRange("C2:C11").format.wrapText = true;
sheet.getRange("A:A").format.columnWidth = 16;
sheet.getRange("B:B").format.columnWidth = 10;
sheet.getRange("C:C").format.columnWidth = 62;
sheet.getRange("1:1").format.rowHeight = 24;
sheet.getRange("2:11").format.rowHeight = 42;

await fs.mkdir("/Users/nexzir/Code/Java/Qiming-IntelliLearn/outputs/course-detail-template", { recursive: true });
const output = await SpreadsheetFile.exportXlsx(workbook);
await output.save(outputPath);
