const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const crypto = require("node:crypto");
const ts = require("typescript");
const source = fs.readFileSync("lib/coming-eventually/tracking.ts", "utf8");
const js = ts.transpileModule(source, {compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2017}}).outputText;
const mod = {exports:{}};
new Function("exports","module",js)(mod.exports,mod);
const {suggestCarriers,trackingLink,safeTrackingUrl,trackingQr,validDraftRecipient,emailDraftLink,canMakeTrackingQr} = mod.exports;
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

test("draft links accept one recipient and safely encode subject and body",()=>{
  assert.equal(validDraftRecipient(""),true);
  assert.equal(validDraftRecipient("jamie+gift@example.com"),true);
  assert.equal(validDraftRecipient("a@example.com,b@example.com"),false);
  assert.equal(validDraftRecipient("a@example.com\r\nBcc: x@example.com"),false);
  assert.equal(emailDraftLink("a@example.com,b@example.com","Hi","Hello"),"");
  const link=emailDraftLink("jamie+gift@example.com","Gift\r\nBcc: test","A & B\nhttps://example.com/?id=12&x=3");
  assert.equal(link,"mailto:jamie%2Bgift@example.com?subject=Gift%20Bcc%3A%20test&body=A%20%26%20B%0D%0Ahttps%3A%2F%2Fexample.com%2F%3Fid%3D12%26x%3D3");
  assert.doesNotThrow(()=>emailDraftLink("","Gift","\ud800"));
});
test("QR capacity is measured in UTF-8 bytes",()=>{
  assert.equal(canMakeTrackingQr(""),false);
  assert.equal(canMakeTrackingQr("x".repeat(134)),true);
  assert.equal(canMakeTrackingQr("x".repeat(135)),false);
  assert.equal(canMakeTrackingQr("é".repeat(68)),false);
});
