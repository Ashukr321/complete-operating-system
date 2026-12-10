// Serializable navigation data passed from the server layout to client components.
export type NavItem = { title: string; url: string; group?: string };
export type NavCategory = { slug: string; title: string; items: NavItem[] };
