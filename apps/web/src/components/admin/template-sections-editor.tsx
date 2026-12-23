"use client";

import { useState, type FormEvent } from "react";
import type {
  HowTrackingStep,
  HowTrackingWorksSection,
  OurStorySection,
  WhatWeDoExample,
  WhatWeDoSection,
} from "@chowk/shared";
import type { ShopRecord, UpdateShopInput } from "../../lib/admin-types";
import { Button } from "../ui/button";
import { Card } from "../ui/card";
import { Input } from "../ui/input";
import { Switch } from "../ui/switch";
import { Textarea } from "../ui/textarea";

const ICON_OPTIONS = [
  "wrench",
  "gauge",
  "shield-check",
  "car",
  "wheat",
  "coffee",
  "spray-can",
  "utensils",
  "shopping-bag",
];

function padExamples(existing: WhatWeDoExample[] | undefined): WhatWeDoExample[] {
  return [0, 1, 2].map((idx) => {
    const item = existing?.[idx];
    return {
      visible: item?.visible ?? false,
      icon: item?.icon ?? "wrench",
      imageUrl: item?.imageUrl ?? "",
      title: { en: item?.title?.en ?? "", ne: item?.title?.ne ?? "" },
      subtitle: { en: item?.subtitle?.en ?? "", ne: item?.subtitle?.ne ?? "" },
      categoryId: item?.categoryId ?? null,
      sortOrder: idx,
    };
  });
}

function padSteps(existing: HowTrackingStep[] | undefined): HowTrackingStep[] {
  return [0, 1, 2].map((idx) => {
    const step = existing?.[idx];
    return {
      visible: step?.visible ?? true,
      title: { en: step?.title?.en ?? "", ne: step?.title?.ne ?? "" },
      subtitle: { en: step?.subtitle?.en ?? "", ne: step?.subtitle?.ne ?? "" },
      sortOrder: idx,
    };
  });
}

function i18nVal(en: string, ne: string): Record<string, string> | undefined {
  const e = en.trim();
  const n = ne.trim();
  if (!e && !n) return undefined;
  return { ...(e ? { en: e } : {}), ...(n ? { ne: n } : {}) };
}

export function TemplateSectionsEditor({
  shop,
  canEdit,
  isSaving,
  onSave,
}: {
  shop: ShopRecord;
  canEdit: boolean;
  isSaving: boolean;
  onSave: (patch: UpdateShopInput) => void;
}) {
  const isTracking = shop.templateType === "TRACKING";

  // How tracking works
  const [howVisible, setHowVisible] = useState(shop.howTrackingWorksSection?.visible ?? true);
  const [howHeadingEn, setHowHeadingEn] = useState(shop.howTrackingWorksSection?.heading?.en ?? "");
  const [howHeadingNe, setHowHeadingNe] = useState(shop.howTrackingWorksSection?.heading?.ne ?? "");
  const [howSteps, setHowSteps] = useState<HowTrackingStep[]>(() =>
    padSteps(shop.howTrackingWorksSection?.steps),
  );

  // What we do
  const [whatVisible, setWhatVisible] = useState(shop.whatWeDoSection?.visible ?? true);
  const [whatHeadingEn, setWhatHeadingEn] = useState(shop.whatWeDoSection?.heading?.en ?? "");
  const [whatHeadingNe, setWhatHeadingNe] = useState(shop.whatWeDoSection?.heading?.ne ?? "");
  const [whatBodyEn, setWhatBodyEn] = useState(
    shop.whatWeDoSection?.body?.en ?? shop.whatWeDo?.en ?? "",
  );
  const [whatBodyNe, setWhatBodyNe] = useState(
    shop.whatWeDoSection?.body?.ne ?? shop.whatWeDo?.ne ?? "",
  );
  const [examples, setExamples] = useState<WhatWeDoExample[]>(() =>
    padExamples(shop.whatWeDoSection?.examples),
  );

  // Our story
  const [storyVisible, setStoryVisible] = useState(shop.ourStorySection?.visible ?? true);
  const [storyHeadingEn, setStoryHeadingEn] = useState(shop.ourStorySection?.heading?.en ?? "");
  const [storyHeadingNe, setStoryHeadingNe] = useState(shop.ourStorySection?.heading?.ne ?? "");
  const [storyBodyEn, setStoryBodyEn] = useState(
    shop.ourStorySection?.body?.en ?? shop.story?.en ?? "",
  );
  const [storyBodyNe, setStoryBodyNe] = useState(
    shop.ourStorySection?.body?.ne ?? shop.story?.ne ?? "",
  );
  const [storyImageUrl, setStoryImageUrl] = useState(shop.ourStorySection?.imageUrl ?? "");
  const [storyBtnEn, setStoryBtnEn] = useState(shop.ourStorySection?.buttonLabel?.en ?? "");
  const [storyBtnNe, setStoryBtnNe] = useState(shop.ourStorySection?.buttonLabel?.ne ?? "");

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();

    const whatWeDoSection: WhatWeDoSection = {
      visible: whatVisible,
      heading: i18nVal(whatHeadingEn, whatHeadingNe),
      body: i18nVal(whatBodyEn, whatBodyNe),
      examples: examples
        .filter((ex) => ex.title.en?.trim() || ex.title.ne?.trim())
        .map((ex, idx) => ({
          visible: ex.visible,
          icon: ex.icon || undefined,
          imageUrl: ex.imageUrl?.trim() || undefined,
          title: { en: ex.title.en?.trim() ?? "", ne: ex.title.ne?.trim() ?? "" },
          subtitle: { en: ex.subtitle.en?.trim() ?? "", ne: ex.subtitle.ne?.trim() ?? "" },
          categoryId: ex.categoryId ?? null,
          sortOrder: idx,
        })),
    };

    const ourStorySection: OurStorySection = {
      visible: storyVisible,
      heading: i18nVal(storyHeadingEn, storyHeadingNe),
      body: i18nVal(storyBodyEn, storyBodyNe),
      ...(storyImageUrl.trim() ? { imageUrl: storyImageUrl.trim() } : {}),
      buttonLabel: i18nVal(storyBtnEn, storyBtnNe),
    };

    const patch: UpdateShopInput = {
      whatWeDoSection,
      ourStorySection,
    };

    if (isTracking) {
      const howTrackingWorksSection: HowTrackingWorksSection = {
        visible: howVisible,
        heading: i18nVal(howHeadingEn, howHeadingNe),
        steps: howSteps
          .filter((s) => s.title.en?.trim() || s.title.ne?.trim())
          .map((s, idx) => ({
            visible: s.visible,
            title: { en: s.title.en?.trim() ?? "", ne: s.title.ne?.trim() ?? "" },
            subtitle: { en: s.subtitle.en?.trim() ?? "", ne: s.subtitle.ne?.trim() ?? "" },
            sortOrder: idx,
          })),
      };
      patch.howTrackingWorksSection = howTrackingWorksSection;
    }

    onSave(patch);
  };

  return (
    <Card>
      <form onSubmit={handleSubmit} className="space-y-8">
        {isTracking ? (
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-4 border-b border-border pb-3">
              <div>
                <h3 className="text-base font-semibold text-foreground">How tracking works</h3>
                <p className="text-xs text-muted-foreground">
                  3 short steps shown below the tracking lookup hero.
                </p>
              </div>
              <Switch checked={howVisible} onChange={setHowVisible} label="Show section" />
            </div>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <Input
                label="Section heading (English)"
                value={howHeadingEn}
                onChange={(e) => setHowHeadingEn(e.target.value)}
                placeholder="How tracking works"
              />
              <Input
                label="Section heading (Nepali)"
                value={howHeadingNe}
                onChange={(e) => setHowHeadingNe(e.target.value)}
                placeholder="ट्र्याकिङ कसरी काम गर्छ"
              />
            </div>
            <div className="space-y-3">
              {howSteps.map((step, idx) => (
                <div
                  key={idx}
                  className="space-y-3 rounded-xl border border-border bg-background p-4"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-foreground">Step {idx + 1}</span>
                    <Switch
                      checked={step.visible}
                      onChange={(checked) =>
                        setHowSteps((prev) =>
                          prev.map((item, i) => (i === idx ? { ...item, visible: checked } : item)),
                        )
                      }
                      label="Show step"
                    />
                  </div>
                  <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                    <Input
                      label="Title (English)"
                      value={step.title.en ?? ""}
                      onChange={(e) =>
                        setHowSteps((prev) =>
                          prev.map((item, i) =>
                            i === idx
                              ? { ...item, title: { ...item.title, en: e.target.value } }
                              : item,
                          ),
                        )
                      }
                    />
                    <Input
                      label="Title (Nepali)"
                      value={step.title.ne ?? ""}
                      onChange={(e) =>
                        setHowSteps((prev) =>
                          prev.map((item, i) =>
                            i === idx
                              ? { ...item, title: { ...item.title, ne: e.target.value } }
                              : item,
                          ),
                        )
                      }
                    />
                    <Input
                      label="Description (English)"
                      value={step.subtitle.en ?? ""}
                      onChange={(e) =>
                        setHowSteps((prev) =>
                          prev.map((item, i) =>
                            i === idx
                              ? { ...item, subtitle: { ...item.subtitle, en: e.target.value } }
                              : item,
                          ),
                        )
                      }
                    />
                    <Input
                      label="Description (Nepali)"
                      value={step.subtitle.ne ?? ""}
                      onChange={(e) =>
                        setHowSteps((prev) =>
                          prev.map((item, i) =>
                            i === idx
                              ? { ...item, subtitle: { ...item.subtitle, ne: e.target.value } }
                              : item,
                          ),
                        )
                      }
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : null}

        <div className="space-y-4">
          <div className="flex items-center justify-between gap-4 border-b border-border pb-3">
            <div>
              <h3 className="text-base font-semibold text-foreground">What we do</h3>
              <p className="text-xs text-muted-foreground">
                Overview text on the left and up to 3 linked service examples on the right.
              </p>
            </div>
            <Switch checked={whatVisible} onChange={setWhatVisible} label="Show section" />
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Input
              label="Section heading (English)"
              value={whatHeadingEn}
              onChange={(e) => setWhatHeadingEn(e.target.value)}
              placeholder="What we do"
            />
            <Input
              label="Section heading (Nepali)"
              value={whatHeadingNe}
              onChange={(e) => setWhatHeadingNe(e.target.value)}
              placeholder="हामी के गर्छौँ"
            />
            <Textarea
              label="Body text (English)"
              value={whatBodyEn}
              onChange={(e) => setWhatBodyEn(e.target.value)}
            />
            <Textarea
              label="Body text (Nepali)"
              value={whatBodyNe}
              onChange={(e) => setWhatBodyNe(e.target.value)}
            />
          </div>

          <div className="space-y-3">
            {examples.map((ex, idx) => (
              <div
                key={idx}
                className="space-y-3 rounded-xl border border-border bg-background p-4"
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-foreground">Example {idx + 1}</span>
                  <Switch
                    checked={ex.visible}
                    onChange={(checked) =>
                      setExamples((prev) =>
                        prev.map((item, i) => (i === idx ? { ...item, visible: checked } : item)),
                      )
                    }
                    label="Show example"
                  />
                </div>
                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                  <Input
                    label="Title (English)"
                    value={ex.title.en ?? ""}
                    onChange={(e) =>
                      setExamples((prev) =>
                        prev.map((item, i) =>
                          i === idx
                            ? { ...item, title: { ...item.title, en: e.target.value } }
                            : item,
                        ),
                      )
                    }
                  />
                  <Input
                    label="Title (Nepali)"
                    value={ex.title.ne ?? ""}
                    onChange={(e) =>
                      setExamples((prev) =>
                        prev.map((item, i) =>
                          i === idx
                            ? { ...item, title: { ...item.title, ne: e.target.value } }
                            : item,
                        ),
                      )
                    }
                  />
                  <Input
                    label="Subtitle (English)"
                    value={ex.subtitle.en ?? ""}
                    onChange={(e) =>
                      setExamples((prev) =>
                        prev.map((item, i) =>
                          i === idx
                            ? { ...item, subtitle: { ...item.subtitle, en: e.target.value } }
                            : item,
                        ),
                      )
                    }
                  />
                  <Input
                    label="Subtitle (Nepali)"
                    value={ex.subtitle.ne ?? ""}
                    onChange={(e) =>
                      setExamples((prev) =>
                        prev.map((item, i) =>
                          i === idx
                            ? { ...item, subtitle: { ...item.subtitle, ne: e.target.value } }
                            : item,
                        ),
                      )
                    }
                  />
                  <div className="space-y-1.5">
                    <label
                      htmlFor={`ex-icon-${idx}`}
                      className="block text-sm font-medium text-foreground"
                    >
                      Icon
                    </label>
                    <select
                      id={`ex-icon-${idx}`}
                      value={ex.icon ?? "wrench"}
                      onChange={(e) =>
                        setExamples((prev) =>
                          prev.map((item, i) =>
                            i === idx ? { ...item, icon: e.target.value } : item,
                          ),
                        )
                      }
                      className="min-h-11 w-full rounded-[10px] border border-input bg-card px-3.5 py-2 text-base text-foreground"
                    >
                      {ICON_OPTIONS.map((icon) => (
                        <option key={icon} value={icon}>
                          {icon}
                        </option>
                      ))}
                    </select>
                  </div>
                  <Input
                    label="Image URL (optional)"
                    type="url"
                    value={ex.imageUrl ?? ""}
                    onChange={(e) =>
                      setExamples((prev) =>
                        prev.map((item, i) =>
                          i === idx ? { ...item, imageUrl: e.target.value } : item,
                        ),
                      )
                    }
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between gap-4 border-b border-border pb-3">
            <div>
              <h3 className="text-base font-semibold text-foreground">Our story</h3>
              <p className="text-xs text-muted-foreground">
                Story text, photo URL, and CTA button label.
              </p>
            </div>
            <Switch checked={storyVisible} onChange={setStoryVisible} label="Show section" />
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Input
              label="Section heading (English)"
              value={storyHeadingEn}
              onChange={(e) => setStoryHeadingEn(e.target.value)}
              placeholder="Our story"
            />
            <Input
              label="Section heading (Nepali)"
              value={storyHeadingNe}
              onChange={(e) => setStoryHeadingNe(e.target.value)}
              placeholder="हाम्रो कथा"
            />
            <Textarea
              label="Story body (English)"
              value={storyBodyEn}
              onChange={(e) => setStoryBodyEn(e.target.value)}
            />
            <Textarea
              label="Story body (Nepali)"
              value={storyBodyNe}
              onChange={(e) => setStoryBodyNe(e.target.value)}
            />
            <Input
              label="Story photo URL"
              type="url"
              value={storyImageUrl}
              onChange={(e) => setStoryImageUrl(e.target.value)}
            />
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Input
                label="Button label (English)"
                value={storyBtnEn}
                onChange={(e) => setStoryBtnEn(e.target.value)}
                placeholder={isTracking ? "Track my order" : "View items"}
              />
              <Input
                label="Button label (Nepali)"
                value={storyBtnNe}
                onChange={(e) => setStoryBtnNe(e.target.value)}
                placeholder={isTracking ? "मेरो अर्डर ट्र्याक गर्नुहोस्" : "सामान हेर्नुहोस्"}
              />
            </div>
          </div>
        </div>

        {canEdit ? (
          <div className="flex justify-end">
            <Button type="submit" disabled={isSaving}>
              {isSaving ? "Saving..." : "Save sections"}
            </Button>
          </div>
        ) : null}
      </form>
    </Card>
  );
}
