/** Tools that each role can choose in "¿Con qué trabajas?" (KB 03 §3). */
export const stackByRole: Readonly<Record<string, readonly string[]>> = {
  frontend: ['React', 'TypeScript', 'Angular', 'Vue', 'CSS', 'Next.js', 'Tailwind', 'Testing', 'Figma', 'Git'],
  backend: ['Node.js', 'Java', 'Python', 'C# / .NET', 'PHP', 'Go', 'SQL', 'Docker', 'AWS', 'Git'],
  fullstack: ['React', 'Angular', 'Vue', 'TypeScript', 'Node.js', 'Java', 'Python', 'C# / .NET', 'SQL', 'Docker'],
  mobile: ['Kotlin', 'Swift', 'Flutter', 'React Native', 'Android Studio', 'Xcode', 'Firebase', 'Git'],
  qa: ['Selenium', 'Cypress', 'Playwright', 'Postman', 'Appium', 'JMeter', 'SQL', 'Jira'],
  data: ['SQL', 'Python', 'Power BI', 'Tableau', 'Excel', 'Spark', 'Airflow', 'dbt'],
  devops: ['AWS', 'Azure', 'Google Cloud', 'Docker', 'Kubernetes', 'Terraform', 'Linux', 'Jenkins', 'GitHub Actions'],
  requirements_analyst: ['Jira', 'Confluence', 'SQL', 'BPMN', 'UML', 'Figma', 'Excel', 'Postman'],
  support: ['ServiceNow', 'Zendesk', 'Jira', 'Windows', 'Linux', 'Active Directory', 'SQL', 'Excel'],
  implementer: ['SAP', 'Salesforce', 'SQL', 'Excel', 'Postman', 'Power BI', 'Jira'],
  pm_scrum: ['Jira', 'Confluence', 'Trello', 'Azure DevOps', 'Notion', 'Miro', 'Excel'],
  ux_ui: ['Figma', 'FigJam', 'Adobe XD', 'Illustrator', 'Photoshop', 'Maze', 'Hotjar', 'HTML / CSS'],
  student: ['Python', 'Java', 'JavaScript', 'HTML / CSS', 'C++', 'SQL', 'Git'],
  other: ['Excel', 'Jira', 'SQL', 'Notion', 'Google Workspace', 'Git'],
};
