export type Exercise =
  | {
      id: string;
      kind: "choose_meaning";
      termId: string;
      prompt: string;
      options: string[];
      answer: string;
    }
  | {
      id: string;
      kind: "match_pairs";
      pairs: { left: string; right: string; termId: string }[];
    }
  | {
      id: string;
      kind: "fill_blank";
      termId: string;
      sentence: string;
      answer: string;
    }
  | {
      id: string;
      kind: "spell";
      termId: string;
      promptZh: string;
      answer: string;
    }
  | {
      id: string;
      kind: "scenario";
      termId: string;
      story: string;
      options: string[];
      answer: string;
    };
