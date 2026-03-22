export const DEFAULT_CODE = `flowchart TD
    A[Start] -->|User visits| B{Has Account?}
    B -->|Yes| C[Login]
    B -->|No| D[Register]
    C --> E[Dashboard]
    D --> E
    E --> F{Action?}
    F -->|View| G[Browse Content]
    F -->|Create| H[New Project]
    F -->|Settings| I[Profile Settings]
    G --> J[Enjoy!]
    H --> J
    I --> J

    style A fill:#4CAF50,stroke:#388E3C,color:#fff
    style J fill:#2196F3,stroke:#1976D2,color:#fff
    style B fill:#FF9800,stroke:#F57C00,color:#fff
    style F fill:#FF9800,stroke:#F57C00,color:#fff`;

export const MINIMAP_W = 200;
export const NAV_STEP  = 120;

export const STORAGE = {
  CODE:     'mmd-code',
  THEME:    'mmd-theme',
  WRAP:     'mmd-wrap',
  DRAWER_W: 'mmd-drawer-w',
  HISTORY:  'mmd-history',
};

export const HISTORY_MAX = 50;

export const TEMPLATES = [
  {
    name: 'Flowchart (TD)',
    icon: 'account_tree',
    description: 'Top-down decision flow',
    code: `flowchart TD
    A[Start] --> B{Decision}
    B -->|Yes| C[Action A]
    B -->|No| D[Action B]
    C --> E[End]
    D --> E`,
  },
  {
    name: 'Flowchart (LR)',
    icon: 'linear_scale',
    description: 'Left-right pipeline',
    code: `flowchart LR
    A[Input] --> B[Process]
    B --> C[Output]
    B --> D[Log]
    D --> C`,
  },
  {
    name: 'Sequence',
    icon: 'forum',
    description: 'Message exchange between actors',
    code: `sequenceDiagram
    participant C as Client
    participant S as Server
    participant D as Database
    C->>S: Request data
    S->>D: Query
    D-->>S: Result set
    S-->>C: JSON response`,
  },
  {
    name: 'Class',
    icon: 'schema',
    description: 'OOP class structure',
    code: `classDiagram
    class Animal {
        +String name
        +int age
        +makeSound()
    }
    class Dog {
        +String breed
        +fetch()
    }
    class Cat {
        +bool indoor
        +purr()
    }
    Animal <|-- Dog
    Animal <|-- Cat`,
  },
  {
    name: 'State',
    icon: 'radio_button_checked',
    description: 'State machine transitions',
    code: `stateDiagram-v2
    [*] --> Idle
    Idle --> Running : start
    Running --> Idle : stop
    Running --> Error : fail
    Error --> Idle : reset
    Idle --> [*]`,
  },
  {
    name: 'ER Diagram',
    icon: 'table_chart',
    description: 'Database entity relationships',
    code: `erDiagram
    CUSTOMER ||--o{ ORDER : places
    ORDER ||--|{ LINE-ITEM : contains
    PRODUCT ||--o{ LINE-ITEM : "included in"
    CUSTOMER {
        int id
        string name
        string email
    }
    ORDER {
        int id
        date created_at
    }`,
  },
  {
    name: 'Gantt Chart',
    icon: 'calendar_month',
    description: 'Project timeline planning',
    code: `gantt
    title Project Timeline
    dateFormat YYYY-MM-DD
    section Planning
        Requirements   :done,    a1, 2024-01-01, 7d
        Design         :active,  a2, 2024-01-08, 7d
    section Development
        Frontend       :         a3, after a2, 14d
        Backend        :         a4, after a2, 14d
    section Testing
        QA             :         a5, after a3, 7d`,
  },
  {
    name: 'Pie Chart',
    icon: 'pie_chart',
    description: 'Proportional data visualization',
    code: `pie title Tech Stack
    "JavaScript" : 42
    "Python" : 28
    "Go" : 15
    "Rust" : 10
    "Other" : 5`,
  },
  {
    name: 'Mindmap',
    icon: 'hub',
    description: 'Hierarchical idea mapping',
    code: `mindmap
  root((Project))
    Frontend
      React
      CSS
      Tests
    Backend
      API
      Database
      Auth
    DevOps
      CI/CD
      Monitoring`,
  },
  {
    name: 'Timeline',
    icon: 'timeline',
    description: 'Chronological event sequence',
    code: `timeline
    title Product Roadmap
    section Q1 2024
        Alpha Release : Internal testing
                      : Bug fixes
    section Q2 2024
        Beta Launch : Public beta
                    : Feedback collection
    section Q3 2024
        v1.0 : General availability`,
  },
  {
    name: 'Git Graph',
    icon: 'merge_type',
    description: 'Branch and commit history',
    code: `gitGraph
    commit id: "Initial commit"
    branch feature/auth
    checkout feature/auth
    commit id: "Add login"
    commit id: "Add signup"
    checkout main
    merge feature/auth
    commit id: "Release v1.0"
    branch hotfix
    checkout hotfix
    commit id: "Fix bug"
    checkout main
    merge hotfix`,
  },
  {
    name: 'User Journey',
    icon: 'route',
    description: 'User experience flow map',
    code: `journey
    title Shopping Experience
    section Discovery
        Visit site: 5: User
        Browse products: 4: User
        Search: 3: User
    section Purchase
        Add to cart: 5: User
        Checkout: 3: User, System
        Payment: 4: User, System
    section Post-purchase
        Receive order: 5: User
        Leave review: 4: User`,
  },
];
