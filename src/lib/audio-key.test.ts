import { describe, expect, test } from "vitest";

import { isOwnAudioKey, newAudioKey } from "./audio-key";

describe("newAudioKey", () => {
  test("puts the file under the user's prefix with its extension", () => {
    expect(newAudioKey("user1", "m4a")).toMatch(
      /^audio\/user1\/[0-9a-f-]{36}\.m4a$/,
    );
  });

  test("never repeats a key", () => {
    expect(newAudioKey("user1", "mp3")).not.toBe(newAudioKey("user1", "mp3"));
  });
});

describe("isOwnAudioKey", () => {
  test("accepts keys made for the same user", () => {
    expect(isOwnAudioKey("user1", newAudioKey("user1", "wav"))).toBe(true);
  });

  test("rejects another user's key", () => {
    expect(isOwnAudioKey("user1", newAudioKey("user2", "wav"))).toBe(false);
    // A user ID that starts with another user's ID is still someone else.
    expect(isOwnAudioKey("user1", newAudioKey("user10", "wav"))).toBe(false);
  });

  test("rejects keys that don't have the exact shape", () => {
    const uuid = "123e4567-e89b-42d3-a456-426614174000";
    expect(isOwnAudioKey("user1", `audio/user1/${uuid}.mp3`)).toBe(true);
    expect(isOwnAudioKey("user1", `audio/user1/${uuid}.exe`)).toBe(false);
    expect(isOwnAudioKey("user1", `audio/user1/../user2/${uuid}.mp3`)).toBe(
      false,
    );
    expect(isOwnAudioKey("user1", `seed/meeting-1.mp3`)).toBe(false);
    expect(isOwnAudioKey("user1", `audio/user1/${uuid}.mp3/extra`)).toBe(false);
  });

  test("treats special characters in a user ID literally", () => {
    const key = newAudioKey("a.b", "mp3");
    expect(isOwnAudioKey("a.b", key)).toBe(true);
    expect(isOwnAudioKey("a.b", key.replace("a.b", "axb"))).toBe(false);
  });
});
