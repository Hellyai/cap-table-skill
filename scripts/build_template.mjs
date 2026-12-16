import {constants} from "node:fs";
import {copyFile,mkdir} from "node:fs/promises";
import path from "node:path";
import {fileURLToPath} from "node:url";

const template = fileURLToPath(new URL("../assets/CapTable-脱密输出范本.xlsx", import.meta.url));
const output = process.argv[2]
  ? path.resolve(process.argv[2])
  : path.resolve("outputs", "示例项目-CapTable.xlsx");

await mkdir(path.dirname(output), {recursive:true});
await copyFile(template, output, constants.COPYFILE_EXCL);
console.log(output);
