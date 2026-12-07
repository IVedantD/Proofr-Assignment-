import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { blankProfile } from "@/lib/data";
import { OutreachProvider, useOutreach } from "@/lib/outreach-store";

function BlankChecker(): ReactNode {
  const { profile, loaded } = useOutreach();
  if (!loaded) {
    return null;
  }
  return <p>{profile.name === "" ? "blank" : profile.name}</p>;
}

function ProfileSetter(): ReactNode {
  const { profile, setProfile, loaded } = useOutreach();
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (loaded) {
      setProfile({ ...blankProfile, name: "Saved Reviewer", email: "a@b.com" });
      setReady(true);
    }
  }, [loaded, setProfile]);
  if (!ready) {
    return null;
  }
  return <input aria-label="Saved name" value={profile.name} readOnly />;
}

afterEach(() => {
  cleanup();
  window.localStorage.clear();
});

describe("Outreach store", () => {
  it("starts with a blank background until the user uploads or edits", () => {
    render(
      <OutreachProvider>
        <BlankChecker />
      </OutreachProvider>,
    );
    expect(screen.getByText("blank")).toBeTruthy();
  });

  it("updates profile in memory after setProfile", () => {
    render(
      <OutreachProvider>
        <ProfileSetter />
      </OutreachProvider>,
    );
    expect(screen.getByLabelText("Saved name")).toHaveValue("Saved Reviewer");
  });
});
