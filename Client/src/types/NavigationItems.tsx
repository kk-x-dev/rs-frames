export interface NavItem {
  label: string;
  path: string;
  showInHeader?: boolean;
  showInFooter?: boolean;
}

export const NavigationItems: NavItem[] = [
  { label: "Home", path: "/", showInHeader: true },
  { label: "Collection", path: "/collection", showInHeader: true, showInFooter: true },
  { label: "All Frames", path: "/all-frames", showInHeader: true, showInFooter: true },
  { label: "Our Story", path: "/our-story", showInHeader: true, showInFooter: true },
  { label: "Services", path: "/services", showInHeader: true, showInFooter: true },
  { label: "Contact", path: "/contact", showInHeader: true, showInFooter: true },
];