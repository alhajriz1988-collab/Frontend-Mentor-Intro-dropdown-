// الصفحات الموجودة فعلًا. العنصر الذي لا يحمل href صفحته لم تُبنَ بعد.
export type AppPath = "/login" | "/register" | "/projects";

export type PictorialIcon =
  | "/icons/icon-checklist.png"
  | "/icons/icon-calendar.png"
  | "/icons/icon-bell.png"
  | "/icons/icon-clock.png";

export interface FeaturesDropdownItem {
  label: "Todo List" | "Calendar" | "Reminders" | "Planning";
  icon: PictorialIcon;
  href?: AppPath;
}

export interface CompanyDropdownItem {
  label: "History" | "Our Team" | "Blog";
  href?: AppPath;
}

export type DropdownItem = FeaturesDropdownItem | CompanyDropdownItem;

export interface FeaturesDropdown {
  kind: "dropdown";
  id: "features";
  label: "Features";
  group: "primary";
  items: readonly FeaturesDropdownItem[];
}

export interface CompanyDropdown {
  kind: "dropdown";
  id: "company";
  label: "Company";
  group: "primary";
  items: readonly CompanyDropdownItem[];
}

export type TopLevelLink =
  | {
      kind: "link";
      label: "Careers";
      group: "primary";
      treatment: "text";
      href?: AppPath;
    }
  | {
      kind: "link";
      label: "About";
      group: "primary";
      treatment: "text";
      href?: AppPath;
    }
  | {
      kind: "link";
      label: "Login";
      group: "account";
      treatment: "text";
      href?: AppPath;
    }
  | {
      kind: "link";
      label: "Register";
      group: "account";
      treatment: "outline";
      href?: AppPath;
    };

export type NavEntry = FeaturesDropdown | CompanyDropdown | TopLevelLink;

export interface NavigationModel {
  entries: readonly NavEntry[];
}
