export const typeDefs = `#graphql
  type User {
    id: ID!
    name: String!
    email: String!
    posts: [Post!]!
  }

  type Post {
    id: ID!
    title: String!
    content: String!
    user: User!
    comments: [Comment!]!
  }

  type Comment {
    id: ID!
    text: String!
    user: User!
    post: Post!
  }

  type Query {
    # Retrieve all records
    getAllUsers: [User!]!
    getAllPosts: [Post!]!
    getAllComments: [Comment!]!

    # Retrieve specific record by ID
    getUserById(id: ID!): User
    getPostById(id: ID!): Post
    getCommentById(id: ID!): Comment

    # Relationship Queries
    getPostsByUser(userId: ID!): [Post!]!
    getUserByPost(postId: ID!): User
    getCommentsByPost(postId: ID!): [Comment!]!
    getPostByComment(commentId: ID!): Post
  }

  type Mutation {
    # User Mutations
    addUser(name: String!, email: String!): User!
    updateUser(id: ID!, name: String, email: String): User
    deleteUser(id: ID!): User

    # Post Mutations
    addPost(title: String!, content: String!, userId: ID!): Post!
    updatePost(id: ID!, title: String, content: String): Post
    deletePost(id: ID!): Post

    # Comment Mutations
    addComment(text: String!, userId: ID!, postId: ID!): Comment!
    updateComment(id: ID!, text: String): Comment
    deleteComment(id: ID!): Comment
  }
`;
