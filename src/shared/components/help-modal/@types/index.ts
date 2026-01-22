type HelpItem = {
  label: string;
  desc: string;
};

export type HelpSection = {
  title: string;
  items: HelpItem[];
};

export type HelpModalProps = {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  sections: HelpSection[]; 
};