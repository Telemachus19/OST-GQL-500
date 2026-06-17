import { users, posts, comments } from "./data.js";

export const resolvers = {
  Query: {
    // Basic Queries
    getAllUsers: () => users,
    getUserById: (_, { id }) => users.find(u => u.id === id),
    getAllPosts: () => posts,
    getPostById: (_, { id }) => posts.find(p => p.id === id),
    getAllComments: () => comments,
    getCommentById: (_, { id }) => comments.find(c => c.id === id),

    // Relationship Queries
    getPostsByUser: (_, { userId }) => posts.filter(p => p.userId === userId),
    getUserByPost: (_, { postId }) => {
      const post = posts.find(p => p.id === postId);
      if (!post) return null;
      return users.find(u => u.id === post.userId);
    },
    getCommentsByPost: (_, { postId }) => comments.filter(c => c.postId === postId),
    getPostByComment: (_, { commentId }) => {
      const comment = comments.find(c => c.id === commentId);
      if (!comment) return null;
      return posts.find(p => p.id === comment.postId);
    }
  },

  Mutation: {
    // User Mutations
    addUser: (_, { name, email }) => {
      const newUser = {
        id: String(Date.now() + Math.floor(Math.random() * 1000)),
        name,
        email
      };
      users.push(newUser);
      return newUser;
    },
    updateUser: (_, { id, name, email }) => {
      const user = users.find(u => u.id === id);
      if (!user) return null;
      if (name !== undefined) user.name = name;
      if (email !== undefined) user.email = email;
      return user;
    },
    deleteUser: (_, { id }) => {
      const userIdx = users.findIndex(u => u.id === id);
      if (userIdx === -1) return null;
      
      const [deletedUser] = users.splice(userIdx, 1);
      
      // Cascade delete: get all posts written by this user
      const userPostIds = posts.filter(p => p.userId === id).map(p => p.id);
      
      // Remove all comments written by this user OR comments on posts written by this user
      for (let i = comments.length - 1; i >= 0; i--) {
        if (comments[i].userId === id || userPostIds.includes(comments[i].postId)) {
          comments.splice(i, 1);
        }
      }
      
      // Remove all posts written by this user
      for (let i = posts.length - 1; i >= 0; i--) {
        if (posts[i].userId === id) {
          posts.splice(i, 1);
        }
      }
      
      return deletedUser;
    },

    // Post Mutations
    addPost: (_, { title, content, userId }) => {
      const userExists = users.some(u => u.id === userId);
      if (!userExists) {
        throw new Error(`User with ID ${userId} does not exist.`);
      }
      const newPost = {
        id: String(Date.now() + Math.floor(Math.random() * 1000)),
        title,
        content,
        userId
      };
      posts.push(newPost);
      return newPost;
    },
    updatePost: (_, { id, title, content }) => {
      const post = posts.find(p => p.id === id);
      if (!post) return null;
      if (title !== undefined) post.title = title;
      if (content !== undefined) post.content = content;
      return post;
    },
    deletePost: (_, { id }) => {
      const postIdx = posts.findIndex(p => p.id === id);
      if (postIdx === -1) return null;
      
      const [deletedPost] = posts.splice(postIdx, 1);
      
      // Cascade delete comments belonging to this post
      for (let i = comments.length - 1; i >= 0; i--) {
        if (comments[i].postId === id) {
          comments.splice(i, 1);
        }
      }
      
      return deletedPost;
    },

    // Comment Mutations
    addComment: (_, { text, userId, postId }) => {
      const userExists = users.some(u => u.id === userId);
      const postExists = posts.some(p => p.id === postId);
      if (!userExists) {
        throw new Error(`User with ID ${userId} does not exist.`);
      }
      if (!postExists) {
        throw new Error(`Post with ID ${postId} does not exist.`);
      }
      const newComment = {
        id: String(Date.now() + Math.floor(Math.random() * 1000)),
        text,
        userId,
        postId
      };
      comments.push(newComment);
      return newComment;
    },
    updateComment: (_, { id, text }) => {
      const comment = comments.find(c => c.id === id);
      if (!comment) return null;
      if (text !== undefined) comment.text = text;
      return comment;
    },
    deleteComment: (_, { id }) => {
      const commentIdx = comments.findIndex(c => c.id === id);
      if (commentIdx === -1) return null;
      
      const [deletedComment] = comments.splice(commentIdx, 1);
      return deletedComment;
    }
  },

  // Field Resolvers for Relationship Queries
  User: {
    posts: (parent) => posts.filter(p => p.userId === parent.id)
  },
  Post: {
    user: (parent) => users.find(u => u.id === parent.userId),
    comments: (parent) => comments.filter(c => c.postId === parent.id)
  },
  Comment: {
    user: (parent) => users.find(u => u.id === parent.userId),
    post: (parent) => posts.find(p => p.id === parent.postId)
  }
};
