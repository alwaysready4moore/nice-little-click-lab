const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const crypto = require("node:crypto");
const ts = require("typescript");
const source = fs.readFileSync("lib/coming-eventually/tracking.ts", "utf8");
const js = ts.transpileModule(source, {compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2017}}).outputText;
const mod = {exports:{}};
new Function("exports","module",js)(mod.exports,mod);
const {suggestCarriers,trackingLink,safeTrackingUrl,trackingQr} = mod.exports;
test("carrier suggestions avoid treating overlapping numeric formats as certain",()=>{
  assert.deepEqual(suggestCarriers("1Z999AA10123456784"),["ups"]);
  assert.deepEqual(suggestCarriers("1234567890"),["dhl","fedex"]);
  assert.deepEqual(suggestCarriers(""),[]);
});
test("carrier URLs encode validated numbers and reject malformed input",()=>{
  assert.equal(trackingLink("ups","1z999aa10123456784"),"https://www.ups.com/track?tracknum=1Z999AA10123456784");
  assert.equal(trackingLink("ups","abc?bad"),"");
  assert.equal(safeTrackingUrl("javascript:alert(1)"),"");
  assert.equal(safeTrackingUrl("https://user:pass@example.com"),"");
  assert.equal(safeTrackingUrl("https://example.com/track"),"https://example.com/track");
});
test("QR encoder matches independent byte-mode version 6-L mask 0 reference",()=>{
  const qr=trackingQr("https://example.com/track");
  assert.equal(qr.length,41);
  const bits=qr.flat().map(x=>x?"1":"0").join("");
  assert.equal(crypto.createHash("sha256").update(bits).digest("hex"),"751dcfa4db889adc959b49b94a6e983a2f69f80ca7e384a3cf777e4ed14d3046");
  assert.equal(trackingQr("x".repeat(135)),null);
});
