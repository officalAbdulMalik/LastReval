export type Faq = {
  question: string;
  answer: string;
};

export type FaqGroup = {
  id: string;
  title: string;
  items: Faq[];
};

export type LegalSection = {
  heading: string;
  body: string;
};
