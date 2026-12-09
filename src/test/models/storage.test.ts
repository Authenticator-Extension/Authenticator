import "mocha";
import { assert } from "chai";
import sinon from "sinon";
import { EntryStorage, BrowserStorage } from "../../models/storage";
import { OTPEntry, OTPType } from "../../models/otp";

describe("EntryStorage", () => {
  afterEach(() => {
    sinon.restore();
  });

  it("renumbers entries in index order when saving entries", async () => {
    const data: { [hash: string]: OTPStorage } = {
      first: {
        dataType: "OTPStorage",
        encrypted: false,
        hash: "first",
        index: 2,
        secret: "JBSWY3DPEHPK3PXP",
        type: "hotp",
      },
      second: {
        dataType: "OTPStorage",
        encrypted: false,
        hash: "second",
        index: 0,
        secret: "JBSWY3DPEHPK3PXP",
        type: "hotp",
      },
    };
    const setStub = sinon.stub(BrowserStorage, "set").resolves();
    sinon.stub(BrowserStorage, "get").resolves(data);

    await EntryStorage.set([
      new OTPEntry({
        encrypted: false,
        hash: "third",
        index: 1,
        secret: "JBSWY3DPEHPK3PXP",
        type: OTPType.hotp,
      }),
    ]);

    assert.deepEqual(
      Object.entries(setStub.firstCall.args[0]).map(([hash, entry]) => [
        hash,
        entry.index,
      ]),
      [
        ["second", 0],
        ["third", 1],
        ["first", 2],
      ]
    );
  });
});
