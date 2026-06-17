import React, { useState, useEffect } from "react";

const GRAPHQL_ENDPOINT = "http://localhost:4000/";

export default function App() {
  const [data, setData] = useState({ getAllUsers: [], getAllPosts: [], getAllComments: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Form states
  const [userName, setUserName] = useState("");
  const [userEmail, setUserEmail] = useState("");

  const [postTitle, setPostTitle] = useState("");
  const [postContent, setPostContent] = useState("");
  const [postUserId, setPostUserId] = useState("");

  const [commentText, setCommentText] = useState("");
  const [commentUserId, setCommentUserId] = useState("");
  const [commentPostId, setCommentPostId] = useState("");

  // Fetch all data from GraphQL API
  const fetchData = async () => {
    const query = `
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

    try {
      const res = await fetch(GRAPHQL_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query }),
      });
      const json = await res.json();
      if (json.errors) {
        throw new Error(json.errors[0].message);
      }
      setData(json.data || { getAllUsers: [], getAllPosts: [], getAllComments: [] });
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Helper helper to send mutations
  const runMutation = async (mutation, variables = {}) => {
    try {
      setLoading(true);
      const res = await fetch(GRAPHQL_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: mutation, variables }),
      });
      const json = await res.json();
      if (json.errors) {
        throw new Error(json.errors[0].message);
      }
      await fetchData();
    } catch (err) {
      alert("Mutation error: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  // Actions
  const handleAddUser = (e) => {
    e.preventDefault();
    if (!userName || !userEmail) return;
    const mutation = `
      mutation AddUser($name: String!, $email: String!) {
        addUser(name: $name, email: $email) {
          id
        }
      }
    `;
    runMutation(mutation, { name: userName, email: userEmail });
    setUserName("");
    setUserEmail("");
  };

  const handleAddPost = (e) => {
    e.preventDefault();
    const userId = postUserId || data.getAllUsers[0]?.id;
    if (!postTitle || !postContent || !userId) {
      alert("Please enter a title, content, and select an author.");
      return;
    }
    const mutation = `
      mutation AddPost($title: String!, $content: String!, $userId: ID!) {
        addPost(title: $title, content: $content, userId: $userId) {
          id
        }
      }
    `;
    runMutation(mutation, { title: postTitle, content: postContent, userId });
    setPostTitle("");
    setPostContent("");
  };

  const handleAddComment = (e) => {
    e.preventDefault();
    const userId = commentUserId || data.getAllUsers[0]?.id;
    const postId = commentPostId || data.getAllPosts[0]?.id;
    if (!commentText || !userId || !postId) {
      alert("Please enter text, select a user, and select a post.");
      return;
    }
    const mutation = `
      mutation AddComment($text: String!, $userId: ID!, $postId: ID!) {
        addComment(text: $text, userId: $userId, postId: $postId) {
          id
        }
      }
    `;
    runMutation(mutation, { text: commentText, userId, postId });
    setCommentText("");
  };

  const handleDeleteUser = (id) => {
    const mutation = `
      mutation DeleteUser($id: ID!) {
        deleteUser(id: $id) {
          id
        }
      }
    `;
    runMutation(mutation, { id });
  };

  const handleDeletePost = (id) => {
    const mutation = `
      mutation DeletePost($id: ID!) {
        deletePost(id: $id) {
          id
        }
      }
    `;
    runMutation(mutation, { id });
  };

  const handleDeleteComment = (id) => {
    const mutation = `
      mutation DeleteComment($id: ID!) {
        deleteComment(id: $id) {
          id
        }
      }
    `;
    runMutation(mutation, { id });
  };

  if (loading && (!data.getAllUsers.length && !data.getAllPosts.length && !data.getAllComments.length)) {
    return <div style={{ padding: "20px" }}>Loading data from GraphQL API...</div>;
  }

  return (
    <div style={{ padding: "20px", fontFamily: "sans-serif" }}>
      <h1>GraphQL Lab 1 API Sandbox</h1>
      {error && <div style={{ color: "red", padding: "10px", border: "1px solid red", marginBottom: "20px" }}>Error: {error}</div>}
      <hr />

      {/* Users Section */}
      <div style={{ marginBottom: "40px" }}>
        <h2>Users</h2>
        <ul>
          {data.getAllUsers.map((u) => (
            <li key={u.id} style={{ margin: "10px 0" }}>
              <strong>{u.name}</strong> ({u.email}) - ID: {u.id}{" "}
              <button onClick={() => handleDeleteUser(u.id)}>Delete</button>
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
              <button onClick={() => handleDeletePost(p.id)}>Delete</button>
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
              <button onClick={() => handleDeleteComment(c.id)}>Delete</button>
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
