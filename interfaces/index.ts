export interface IUser {
  name: string;
  email: string;
  phone: string;
  password: string;
  intro: {
    title: string;
    caption: string;
    hero_image: string;
    about: string;
  };
  experiences: {
    company: string;
    role: string;
    from: string;
    to: string;
    description: string;
    location: string;
  }[];
  educations: {
    institution: string;
    degree: string;
    from: string;
    to: string;
    location: string;
    description: string; // optional in the form; "" when empty
  }[];
  projects: {
    title: string;
    description: string;
    demo_link: string;
    github_link: string;
    image: string;
    tech_stack: string[];
  }[];
  courses: {
    title: string;
    description: string;
    image: string;
    purchase_link: string;
    tech_stack: string[];
  }[];
  skills: {
    name: string;
    proficiency: number; // 1-10 scale
  }[];
  id: number;
  created_at: string;
}

export interface ContactUsQuery {
  id: number;
  created_at: string;
  name: string;
  email: string;
  query: string;
  user_id: number;
} // table name = portfolio_contact_us_query
