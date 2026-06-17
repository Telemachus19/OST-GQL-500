import React, { useState } from "react";
import { useQuery, useMutation } from "@apollo/client/react";
import { gql } from "@apollo/client";

// Simple GraphQL Queries and Mutations
const GET_ALL_DATA = gql`
  query GetAllData {
    getAllUsers {
      id
      name
      email
    }
    getAllPosts {
      id
      title
      content
      user {
        id
        name
      }
    }
    getAllComments {
      id
      text
      user {
        id
        name
      }
      post {
        id
        title
      }
    }
  }
`;

const ADD_USER = gql`
  mutation AddUser($name: String!, $email: String!) {
    addUser(name: $name, email: $email) {
      id
      name
      email
    }
  }
`;

const DELETE_USER = gql`
  mutation DeleteUser($id: ID!) {
    deleteUser(id: $id) {
      id
    }
  }
`;

const ADD_POST = gql`
  mutation AddPost($title: String!, $content: String!, $userId: ID!) {
    addPost(title: $title, content: $content, userId: $userId) {
      id
      title
    }
  }
`;

const DELETE_POST = gql`
  mutation DeletePost($id: ID!) {
    deletePost(id: $id) {
      id
    }
  }
`;

const ADD_COMMENT = gql`
  mutation AddComment($text: String!, $userId: ID!, $postId: ID!) {
    addComment(text: $text, userId: $userId, postId: $postId) {
      id
      text
    }
  }
`;

const DELETE_COMMENT = gql`
  mutation DeleteComment($id: ID!) {
    deleteComment(id: $id) {
      id
    }
  }
`;

export default function App() {
  const { loading, error, data } = useQuery(GET_ALL_DATA);

  // Mutations
  const [addUser] = useMutation(ADD_USER, { refetchQueries: [{ query: GET_ALL_DATA }] });
  const [deleteUser] = useMutation(DELETE_USER, { refetchQueries: [{ query: GET_ALL_DATA }] });
  const [addPost] = useMutation(ADD_POST, { refetchQueries: [{ query: GET_ALL_DATA }] });
  const [deletePost] = useMutation(DELETE_POST, { refetchQueries: [{ query: GET_ALL_DATA }] });
  const [addComment] = useMutation(ADD_COMMENT, { refetchQueries: [{ query: GET_ALL_DATA }] });
  const [deleteComment] = useMutation(DELETE_COMMENT, { refetchQueries: [{ query: GET_ALL_DATA }] });

  // Form states
  const [userName, setUserName] = useState("");
  const [userEmail, setUserEmail] = useState("");

  const [postTitle, setPostTitle] = useState("");
  const [postContent, setPostContent] = useState("");
  const [postUserId, setPostUserId] = useState("");

  const [commentText, setCommentText] = useState("");
  const [commentUserId, setCommentUserId] = useState("");
  const [commentPostId, setCommentPostId] = useState("");

  const handleAddUser = async (e) => {
    e.preventDefault();
    if (!userName || !userEmail) return;
    try {
      await addUser({ variables: { name: userName, email: userEmail } });
      setUserName("");
      setUserEmail("");
    } catch (err) {
      alert(err.message);
    }
  };

  const handleAddPost = async (e) => {
    e.preventDefault();
    const userId = postUserId || data?.getAllUsers[0]?.id;
    if (!postTitle || !postContent || !userId) return;
    try {
      await addPost({ variables: { title: postTitle, content: postContent, userId } });
      setPostTitle("");
      setPostContent("");
    } catch (err) {
      alert(err.message);
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    const userId = commentUserId || data?.getAllUsers[0]?.id;
    const postId = commentPostId || data?.getAllPosts[0]?.id;
    if (!commentText || !userId || !postId) return;
    try {
      await addComment({ variables: { text: commentText, userId, postId } });
      setCommentText("");
    } catch (err) {
      alert(err.message);
    }
  };

  if (loading) return <div>Loading data...</div>;
  if (error) return <div>Error connecting to server: {error.message}</div>;

  return (
    <div style={{ padding: "20px", fontFamily: "sans-serif" }}>
      <h1>GraphQL Lab 1 API Sandbox</h1>
      <hr />

      {/* Users Section */}
      <div style={{ marginBottom: "40px" }}>
        <h2>Users</h2>
        <ul>
          {data.getAllUsers.map((u) => (
            <li key={u.id} style={{ margin: "10px 0" }}>
              <strong>{u.name}</strong> ({u.email}) - ID: {u.id}{" "}
              <button onClick={() => deleteUser({ variables: { id: u.id } })}>Delete</button>
            </li>
          ))}
        </ul>

        <h3>Add User</h3>
        <form onSubmit={handleAddUser}>
          <input
            type="text"
            placeholder="Name"
            value={userName}
            onChange={(e) => setUserName(e.target.value)}
            style={{ marginRight: "10px" }}
          />
          <input
            type="email"
            placeholder="Email"
            value={userEmail}
            onChange={(e) => setUserEmail(e.target.value)}
            style={{ marginRight: "10px" }}
          />
          <button type="submit">Add User</button>
        </form>
      </div>
      <hr />

      {/* Posts Section */}
      <div style={{ marginBottom: "40px" }}>
        <h2>Posts</h2>
        <ul>
          {data.getAllPosts.map((p) => (
            <li key={p.id} style={{ margin: "15px 0" }}>
              <strong>{p.title}</strong> - ID: {p.id}
              <br />
              {p.content}
              <br />
              <small>Author: {p.user?.name || "Unknown"} (ID: {p.user?.id})</small>{" "}
              <button onClick={() => deletePost({ variables: { id: p.id } })}>Delete</button>
            </li>
          ))}
        </ul>

        <h3>Add Post</h3>
        <form onSubmit={handleAddPost}>
          <input
            type="text"
            placeholder="Title"
            value={postTitle}
            onChange={(e) => setPostTitle(e.target.value)}
            style={{ marginRight: "10px", display: "block", marginBottom: "5px" }}
          />
          <textarea
            placeholder="Content"
            value={postContent}
            onChange={(e) => setPostContent(e.target.value)}
            style={{ marginRight: "10px", display: "block", marginBottom: "5px", width: "300px" }}
          />
          <label style={{ display: "block", marginBottom: "10px" }}>
            Author User:{" "}
            <select value={postUserId} onChange={(e) => setPostUserId(e.target.value)}>
              <option value="">-- Select Author --</option>
              {data.getAllUsers.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name}
                </option>
              ))}
            </select>
          </label>
          <button type="submit">Add Post</button>
        </form>
      </div>
      <hr />

      {/* Comments Section */}
      <div style={{ marginBottom: "40px" }}>
        <h2>Comments</h2>
        <ul>
          {data.getAllComments.map((c) => (
            <li key={c.id} style={{ margin: "10px 0" }}>
              "{c.text}" - ID: {c.id}
              <br />
              <small>
                By {c.user?.name || "Unknown"} on Post "{c.post?.title || "Unknown"}" (ID: {c.post?.id})
              </small>{" "}
              <button onClick={() => deleteComment({ variables: { id: c.id } })}>Delete</button>
            </li>
          ))}
        </ul>

        <h3>Add Comment</h3>
        <form onSubmit={handleAddComment}>
          <input
            type="text"
            placeholder="Comment text"
            value={commentText}
            onChange={(e) => setCommentText(e.target.value)}
            style={{ marginRight: "10px", display: "block", marginBottom: "5px", width: "300px" }}
          />
          <label style={{ display: "block", marginBottom: "5px" }}>
            User:{" "}
            <select value={commentUserId} onChange={(e) => setCommentUserId(e.target.value)}>
              <option value="">-- Select User --</option>
              {data.getAllUsers.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name}
                </option>
              ))}
            </select>
          </label>
          <label style={{ display: "block", marginBottom: "10px" }}>
            On Post:{" "}
            <select value={commentPostId} onChange={(e) => setCommentPostId(e.target.value)}>
              <option value="">-- Select Post --</option>
              {data.getAllPosts.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.title}
                </option>
              ))}
            </select>
          </label>
          <button type="submit">Add Comment</button>
        </form>
      </div>
    </div>
  );
}
