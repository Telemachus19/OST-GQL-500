// Static in-memory database arrays
export let users = [
  {
    id: "1",
    name: "Alice Johnson",
    email: "alice@example.com"
  },
  {
    id: "2",
    name: "Bob Smith",
    email: "bob@example.com"
  },
  {
    id: "3",
    name: "Charlie Brown",
    email: "charlie@example.com"
  }
];

export let posts = [
  {
    id: "101",
    title: "Introduction to GraphQL",
    content: "GraphQL is a query language for APIs and a runtime for fulfilling those queries with your existing data.",
    userId: "1"
  },
  {
    id: "102",
    title: "Why React is Awesome",
    content: "React makes it painless to create interactive UIs. Design simple views for each state in your application.",
    userId: "1"
  },
  {
    id: "103",
    title: "Mastering Node.js",
    content: "Node.js is an open-source, cross-platform JavaScript runtime environment that executes JavaScript code outside a web browser.",
    userId: "2"
  }
];

export let comments = [
  {
    id: "201",
    text: "Great introduction! Really cleared up what GraphQL is.",
    userId: "2",
    postId: "101"
  },
  {
    id: "202",
    text: "Can you explain more about resolvers in the next post?",
    userId: "3",
    postId: "101"
  },
  {
    id: "203",
    text: "React has completely changed how I build websites.",
    userId: "2",
    postId: "102"
  },
  {
    id: "204",
    text: "Indeed, React hooks are a lifesaver.",
    userId: "1",
    postId: "102"
  },
  {
    id: "205",
    text: "Node.js performance is amazing with asynchronous I/O.",
    userId: "3",
    postId: "103"
  }
];
