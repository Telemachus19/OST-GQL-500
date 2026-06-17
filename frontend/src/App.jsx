import React, { useState } from "react";
import { useQuery, useMutation } from "@apollo/client/react";
import { gql } from "@apollo/client";
import {
  User as UserIcon,
  BookOpen,
  MessageSquare,
  Plus,
  Edit2,
  Trash2,
  X,
  Users,
  FileText,
  Activity,
  ArrowRight,
  Info,
  ExternalLink
} from "lucide-react";

// Queries & Mutations
const GET_ALL_DATA = gql`
  query GetAllData {
    getAllUsers {
      id
      name
      email
      posts {
        id
        title
        content
      }
    }
    getAllPosts {
      id
      title
      content
      user {
        id
        name
      }
      comments {
        id
        text
        user {
          id
          name
        }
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

const UPDATE_USER = gql`
  mutation UpdateUser($id: ID!, $name: String, $email: String) {
    updateUser(id: $id, name: $name, email: $email) {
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
      name
    }
  }
`;

const ADD_POST = gql`
  mutation AddPost($title: String!, $content: String!, $userId: ID!) {
    addPost(title: $title, content: $content, userId: $userId) {
      id
      title
      content
    }
  }
`;

const UPDATE_POST = gql`
  mutation UpdatePost($id: ID!, $title: String, $content: String) {
    updatePost(id: $id, title: $title, content: $content) {
      id
      title
      content
    }
  }
`;

const DELETE_POST = gql`
  mutation DeletePost($id: ID!) {
    deletePost(id: $id) {
      id
      title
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

const UPDATE_COMMENT = gql`
  mutation UpdateComment($id: ID!, $text: String) {
    updateComment(id: $id, text: $text) {
      id
      text
    }
  }
`;

const DELETE_COMMENT = gql`
  mutation DeleteComment($id: ID!) {
    deleteComment(id: $id) {
      id
      text
    }
  }
`;

export default function App() {
  const [activeTab, setActiveTab] = useState("users");
  const [selectedItem, setSelectedItem] = useState(null); // { type: 'user'|'post'|'comment', id: string }
  const [errorMsg, setErrorMsg] = useState("");

  // Modal control states
  const [modalType, setModalType] = useState(""); // 'add-user' | 'edit-user' | 'add-post' | 'edit-post' | 'add-comment' | 'edit-comment'
  const [modalData, setModalData] = useState({}); // data for editing/creating

  // Fetch all data
  const { loading, error, data } = useQuery(GET_ALL_DATA);

  // Mutations
  const [addUser] = useMutation(ADD_USER, { refetchQueries: [{ query: GET_ALL_DATA }] });
  const [updateUser] = useMutation(UPDATE_USER, { refetchQueries: [{ query: GET_ALL_DATA }] });
  const [deleteUser] = useMutation(DELETE_USER, { refetchQueries: [{ query: GET_ALL_DATA }] });

  const [addPost] = useMutation(ADD_POST, { refetchQueries: [{ query: GET_ALL_DATA }] });
  const [updatePost] = useMutation(UPDATE_POST, { refetchQueries: [{ query: GET_ALL_DATA }] });
  const [deletePost] = useMutation(DELETE_POST, { refetchQueries: [{ query: GET_ALL_DATA }] });

  const [addComment] = useMutation(ADD_COMMENT, { refetchQueries: [{ query: GET_ALL_DATA }] });
  const [updateComment] = useMutation(UPDATE_COMMENT, { refetchQueries: [{ query: GET_ALL_DATA }] });
  const [deleteComment] = useMutation(DELETE_COMMENT, { refetchQueries: [{ query: GET_ALL_DATA }] });

  const handleSelectTab = (tab) => {
    setActiveTab(tab);
    setSelectedItem(null);
  };

  const handleSelectRelation = (type, id) => {
    setActiveTab(`${type}s`);
    setSelectedItem({ type, id });
  };

  // CRUD Operations
  const handleOpenAddModal = () => {
    if (activeTab === "users") {
      setModalType("add-user");
      setModalData({ name: "", email: "" });
    } else if (activeTab === "posts") {
      setModalType("add-post");
      setModalData({ title: "", content: "", userId: data?.getAllUsers[0]?.id || "" });
    } else if (activeTab === "comments") {
      setModalType("add-comment");
      setModalData({ text: "", userId: data?.getAllUsers[0]?.id || "", postId: data?.getAllPosts[0]?.id || "" });
    }
  };

  const handleOpenEditModal = (item, type) => {
    setModalType(`edit-${type}`);
    if (type === "user") {
      setModalData({ id: item.id, name: item.name, email: item.email });
    } else if (type === "post") {
      setModalData({ id: item.id, title: item.title, content: item.content });
    } else if (type === "comment") {
      setModalData({ id: item.id, text: item.text });
    }
  };

  const handleSubmitModal = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    try {
      if (modalType === "add-user") {
        await addUser({ variables: { name: modalData.name, email: modalData.email } });
      } else if (modalType === "edit-user") {
        await updateUser({ variables: { id: modalData.id, name: modalData.name, email: modalData.email } });
      } else if (modalType === "add-post") {
        await addPost({ variables: { title: modalData.title, content: modalData.content, userId: modalData.userId } });
      } else if (modalType === "edit-post") {
        await updatePost({ variables: { id: modalData.id, title: modalData.title, content: modalData.content } });
      } else if (modalType === "add-comment") {
        await addComment({ variables: { text: modalData.text, userId: modalData.userId, postId: modalData.postId } });
      } else if (modalType === "edit-comment") {
        await updateComment({ variables: { id: modalData.id, text: modalData.text } });
      }
      setModalType("");
    } catch (err) {
      setErrorMsg(err.message);
    }
  };

  const handleDeleteItem = async (id, type, nameVal) => {
    if (window.confirm(`Are you sure you want to delete this ${type} "${nameVal}"? This will execute cascading deletes.`)) {
      try {
        if (type === "user") {
          await deleteUser({ variables: { id } });
        } else if (type === "post") {
          await deletePost({ variables: { id } });
        } else if (type === "comment") {
          await deleteComment({ variables: { id } });
        }
        if (selectedItem?.id === id) {
          setSelectedItem(null);
        }
      } catch (err) {
        alert(err.message);
      }
    }
  };

  // Details resolving
  const getSelectedDetails = () => {
    if (!selectedItem) return null;
    if (selectedItem.type === "user") {
      return data?.getAllUsers.find((u) => u.id === selectedItem.id);
    } else if (selectedItem.type === "post") {
      return data?.getAllPosts.find((p) => p.id === selectedItem.id);
    } else if (selectedItem.type === "comment") {
      return data?.getAllComments.find((c) => c.id === selectedItem.id);
    }
    return null;
  };

  const currentDetails = getSelectedDetails();

  return (
    <div className="app-container">
      {/* Header */}
      <header>
        <div className="logo-section">
          <h1>
            <Activity size={32} color="#6366f1" /> GraphExplorer
          </h1>
          <p>Lab 1: User-Post-Comment Relationship Sandbox</p>
        </div>
        <div className={`server-status ${error ? "error" : ""}`}>
          <span className="pulse-dot"></span>
          {error ? "API Offline" : "GraphQL API Online"}
        </div>
      </header>

      {/* Global Error Banner */}
      {error && (
        <div className="error-container">
          <h4>Connection Error</h4>
          <p>Failed to load schema from backend. Is Apollo Server running on port 4000?</p>
          <p style={{ marginTop: "0.5rem", fontSize: "0.85rem", opacity: 0.8 }}>
            Error details: {error.message}
          </p>
        </div>
      )}

      {/* Stats Ribbon */}
      {!loading && !error && data && (
        <div className="stats-bar">
          <div className="stat-card">
            <div className="stat-icon">
              <Users size={24} />
            </div>
            <div className="stat-info">
              <h3>{data.getAllUsers.length}</h3>
              <p>Total Users</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon accent">
              <FileText size={24} />
            </div>
            <div className="stat-info">
              <h3>{data.getAllPosts.length}</h3>
              <p>Total Posts</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon success">
              <MessageSquare size={24} />
            </div>
            <div className="stat-info">
              <h3>{data.getAllComments.length}</h3>
              <p>Total Comments</p>
            </div>
          </div>
        </div>
      )}

      {/* Tabs Menu */}
      <div className="tabs-nav">
        <button
          className={`tab-btn ${activeTab === "users" ? "active" : ""}`}
          onClick={() => handleSelectTab("users")}
        >
          <UserIcon size={18} /> Users
        </button>
        <button
          className={`tab-btn ${activeTab === "posts" ? "active" : ""}`}
          onClick={() => handleSelectTab("posts")}
        >
          <BookOpen size={18} /> Posts
        </button>
        <button
          className={`tab-btn ${activeTab === "comments" ? "active" : ""}`}
          onClick={() => handleSelectTab("comments")}
        >
          <MessageSquare size={18} /> Comments
        </button>
      </div>

      {/* Loading Overlay */}
      {loading && (
        <div className="loader-container">
          <div className="spinner"></div>
          <p>Fetching data from Apollo Server...</p>
        </div>
      )}

      {/* Core Grid */}
      {!loading && !error && data && (
        <div className="dashboard-grid">
          {/* Main List Panel */}
          <div className="main-content-panel">
            <div className="panel-header">
              <h2>All {activeTab.charAt(0).toUpperCase() + activeTab.slice(1)}</h2>
              <button className="btn btn-primary" onClick={handleOpenAddModal}>
                <Plus size={16} /> Add {activeTab.substring(0, activeTab.length - 1)}
              </button>
            </div>

            <div className="card-list">
              {/* Users Tab */}
              {activeTab === "users" &&
                data.getAllUsers.map((user) => (
                  <div
                    key={user.id}
                    className={`data-card ${selectedItem?.type === "user" && selectedItem?.id === user.id ? "selected" : ""}`}
                    onClick={() => setSelectedItem({ type: "user", id: user.id })}
                  >
                    <div className="card-main">
                      <div className="card-title">
                        <UserIcon size={16} color="#6366f1" /> {user.name}
                      </div>
                      <div className="card-subtext">{user.email}</div>
                      <div className="card-relations">
                        <span className="relation-badge">ID: {user.id}</span>
                        <span className="relation-badge">
                          <BookOpen size={12} /> {user.posts.length} Posts
                        </span>
                      </div>
                    </div>
                    <div className="card-actions" onClick={(e) => e.stopPropagation()}>
                      <button className="btn btn-icon-only" onClick={() => handleOpenEditModal(user, "user")}>
                        <Edit2 size={14} />
                      </button>
                      <button className="btn btn-icon-only btn-danger" onClick={() => handleDeleteItem(user.id, "user", user.name)}>
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))}

              {/* Posts Tab */}
              {activeTab === "posts" &&
                data.getAllPosts.map((post) => (
                  <div
                    key={post.id}
                    className={`data-card ${selectedItem?.type === "post" && selectedItem?.id === post.id ? "selected" : ""}`}
                    onClick={() => setSelectedItem({ type: "post", id: post.id })}
                  >
                    <div className="card-main">
                      <div className="card-title">
                        <BookOpen size={16} color="#d946ef" /> {post.title}
                      </div>
                      <div className="card-subtext">
                        by{" "}
                        <span
                          className="relation-badge interactive"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleSelectRelation("user", post.user?.id);
                          }}
                        >
                          {post.user?.name || "Deleted User"} <ExternalLink size={10} />
                        </span>
                      </div>
                      <div className="card-description">{post.content}</div>
                      <div className="card-relations">
                        <span className="relation-badge">ID: {post.id}</span>
                        <span className="relation-badge">
                          <MessageSquare size={12} /> {post.comments.length} Comments
                        </span>
                      </div>
                    </div>
                    <div className="card-actions" onClick={(e) => e.stopPropagation()}>
                      <button className="btn btn-icon-only" onClick={() => handleOpenEditModal(post, "post")}>
                        <Edit2 size={14} />
                      </button>
                      <button className="btn btn-icon-only btn-danger" onClick={() => handleDeleteItem(post.id, "post", post.title)}>
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))}

              {/* Comments Tab */}
              {activeTab === "comments" &&
                data.getAllComments.map((comment) => (
                  <div
                    key={comment.id}
                    className={`data-card ${selectedItem?.type === "comment" && selectedItem?.id === comment.id ? "selected" : ""}`}
                    onClick={() => setSelectedItem({ type: "comment", id: comment.id })}
                  >
                    <div className="card-main">
                      <div className="card-title">
                        <MessageSquare size={16} color="#10b981" /> {comment.text}
                      </div>
                      <div className="card-subtext">
                        by{" "}
                        <span
                          className="relation-badge interactive"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleSelectRelation("user", comment.user?.id);
                          }}
                        >
                          {comment.user?.name || "Deleted User"} <ExternalLink size={10} />
                        </span>
                        {" "}on{" "}
                        <span
                          className="relation-badge interactive"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleSelectRelation("post", comment.post?.id);
                          }}
                        >
                          {comment.post?.title || "Deleted Post"} <ExternalLink size={10} />
                        </span>
                      </div>
                      <div className="card-relations" style={{ marginTop: "0.5rem" }}>
                        <span className="relation-badge">ID: {comment.id}</span>
                      </div>
                    </div>
                    <div className="card-actions" onClick={(e) => e.stopPropagation()}>
                      <button className="btn btn-icon-only" onClick={() => handleOpenEditModal(comment, "comment")}>
                        <Edit2 size={14} />
                      </button>
                      <button className="btn btn-icon-only btn-danger" onClick={() => handleDeleteItem(comment.id, "comment", comment.text.substring(0, 15) + "...")}>
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))}

              {/* Empty state */}
              {((activeTab === "users" && data.getAllUsers.length === 0) ||
                (activeTab === "posts" && data.getAllPosts.length === 0) ||
                (activeTab === "comments" && data.getAllComments.length === 0)) && (
                <div className="details-empty">
                  <Info size={32} />
                  <p>No records found. Click "Add" to create one.</p>
                </div>
              )}
            </div>
          </div>

          {/* Sidebar Detail Panel */}
          <div className="sidebar-panel">
            <h3 className="sidebar-title">
              <Info size={18} color="#6366f1" /> Details Inspector
            </h3>

            {!currentDetails ? (
              <div className="details-empty">
                <ArrowRight size={32} />
                <p>Select any item from the left panel to inspect its relational graph structure.</p>
              </div>
            ) : (
              <div className="details-content">
                {/* User Details */}
                {selectedItem.type === "user" && (
                  <>
                    <div className="details-header">
                      <h3>{currentDetails.name}</h3>
                      <p className="card-subtext">{currentDetails.email}</p>
                      <span className="relation-badge" style={{ marginTop: "0.5rem" }}>ID: {currentDetails.id}</span>
                    </div>

                    <div>
                      <h4 className="details-section-title">Posts ({currentDetails.posts.length})</h4>
                      <div className="relations-list">
                        {currentDetails.posts.map((post) => (
                          <div
                            key={post.id}
                            className="relation-item-card"
                            style={{ cursor: "pointer" }}
                            onClick={() => handleSelectRelation("post", post.id)}
                          >
                            <h4>{post.title}</h4>
                            <p>{post.content.substring(0, 60)}...</p>
                          </div>
                        ))}
                        {currentDetails.posts.length === 0 && (
                          <p style={{ color: "var(--text-muted)", fontSize: "0.9rem" }}>No posts written by this user.</p>
                        )}
                      </div>
                    </div>
                  </>
                )}

                {/* Post Details */}
                {selectedItem.type === "post" && (
                  <>
                    <div className="details-header">
                      <h3>{currentDetails.title}</h3>
                      <p style={{ fontSize: "0.9rem", color: "var(--text-secondary)", marginTop: "0.5rem" }}>
                        Written by:{" "}
                        <span
                          className="relation-badge interactive"
                          onClick={() => handleSelectRelation("user", currentDetails.user?.id)}
                        >
                          {currentDetails.user?.name || "Deleted User"} <ExternalLink size={10} />
                        </span>
                      </p>
                      <span className="relation-badge" style={{ marginTop: "0.5rem" }}>ID: {currentDetails.id}</span>
                      <p className="card-description" style={{ marginTop: "1rem", whiteSpace: "pre-line" }}>
                        {currentDetails.content}
                      </p>
                    </div>

                    <div>
                      <h4 className="details-section-title">Comments ({currentDetails.comments.length})</h4>
                      <div className="relations-list">
                        {currentDetails.comments.map((comment) => (
                          <div key={comment.id} className="relation-item-card">
                            <p style={{ fontWeight: 500, color: "var(--text-primary)" }}>"{comment.text}"</p>
                            <p style={{ fontSize: "0.75rem", display: "flex", gap: "0.25rem", alignItems: "center" }}>
                              by{" "}
                              <span
                                className="relation-badge interactive"
                                style={{ padding: "0.1rem 0.4rem", fontSize: "0.7rem" }}
                                onClick={() => handleSelectRelation("user", comment.user?.id)}
                              >
                                {comment.user?.name || "Deleted User"}
                              </span>
                            </p>
                          </div>
                        ))}
                        {currentDetails.comments.length === 0 && (
                          <p style={{ color: "var(--text-muted)", fontSize: "0.9rem" }}>No comments on this post yet.</p>
                        )}
                      </div>
                    </div>
                  </>
                )}

                {/* Comment Details */}
                {selectedItem.type === "comment" && (
                  <>
                    <div className="details-header">
                      <h4 className="details-section-title">Comment Text</h4>
                      <p style={{ fontSize: "1.1rem", fontWeight: 500, fontStyle: "italic" }}>"{currentDetails.text}"</p>
                      <span className="relation-badge" style={{ marginTop: "0.5rem" }}>ID: {currentDetails.id}</span>
                    </div>

                    <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                      <div>
                        <h4 className="details-section-title">Written By</h4>
                        <div
                          className="relation-item-card"
                          style={{ cursor: "pointer" }}
                          onClick={() => handleSelectRelation("user", currentDetails.user?.id)}
                        >
                          <h4>{currentDetails.user?.name || "Deleted User"}</h4>
                          <p>{currentDetails.user?.email || ""}</p>
                        </div>
                      </div>

                      <div>
                        <h4 className="details-section-title">On Post</h4>
                        <div
                          className="relation-item-card"
                          style={{ cursor: "pointer" }}
                          onClick={() => handleSelectRelation("post", currentDetails.post?.id)}
                        >
                          <h4>{currentDetails.post?.title || "Deleted Post"}</h4>
                          <p>{currentDetails.post?.content ? currentDetails.post.content.substring(0, 60) + "..." : ""}</p>
                        </div>
                      </div>
                    </div>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* CRUD Modal dialogs */}
      {modalType && (
        <div className="modal-overlay" onClick={() => setModalType("")}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>
                {modalType.startsWith("add") ? "Add" : "Edit"}{" "}
                {modalType.endsWith("user") && "User"}
                {modalType.endsWith("post") && "Post"}
                {modalType.endsWith("comment") && "Comment"}
              </h3>
              <button className="close-btn" onClick={() => setModalType("")}>
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmitModal}>
              <div className="modal-body">
                {errorMsg && <div className="error-container">{errorMsg}</div>}

                {/* User Forms */}
                {modalType.endsWith("user") && (
                  <>
                    <div className="form-group">
                      <label htmlFor="user-name">Full Name</label>
                      <input
                        id="user-name"
                        type="text"
                        className="form-input"
                        required
                        value={modalData.name || ""}
                        onChange={(e) => setModalData({ ...modalData, name: e.target.value })}
                        placeholder="e.g. Jane Doe"
                      />
                    </div>
                    <div className="form-group">
                      <label htmlFor="user-email">Email Address</label>
                      <input
                        id="user-email"
                        type="email"
                        className="form-input"
                        required
                        value={modalData.email || ""}
                        onChange={(e) => setModalData({ ...modalData, email: e.target.value })}
                        placeholder="e.g. jane@example.com"
                      />
                    </div>
                  </>
                )}

                {/* Post Forms */}
                {modalType.endsWith("post") && (
                  <>
                    <div className="form-group">
                      <label htmlFor="post-title">Title</label>
                      <input
                        id="post-title"
                        type="text"
                        className="form-input"
                        required
                        value={modalData.title || ""}
                        onChange={(e) => setModalData({ ...modalData, title: e.target.value })}
                        placeholder="Post Title"
                      />
                    </div>
                    <div className="form-group">
                      <label htmlFor="post-content">Content</label>
                      <textarea
                        id="post-content"
                        className="form-textarea"
                        required
                        value={modalData.content || ""}
                        onChange={(e) => setModalData({ ...modalData, content: e.target.value })}
                        placeholder="Write something compelling..."
                      />
                    </div>
                    {modalType === "add-post" && (
                      <div className="form-group">
                        <label htmlFor="post-author">Author User</label>
                        <select
                          id="post-author"
                          className="form-select"
                          required
                          value={modalData.userId || ""}
                          onChange={(e) => setModalData({ ...modalData, userId: e.target.value })}
                        >
                          {data?.getAllUsers.map((user) => (
                            <option key={user.id} value={user.id}>
                              {user.name} ({user.email})
                            </option>
                          ))}
                        </select>
                      </div>
                    )}
                  </>
                )}

                {/* Comment Forms */}
                {modalType.endsWith("comment") && (
                  <>
                    <div className="form-group">
                      <label htmlFor="comment-text">Comment Text</label>
                      <textarea
                        id="comment-text"
                        className="form-textarea"
                        required
                        value={modalData.text || ""}
                        onChange={(e) => setModalData({ ...modalData, text: e.target.value })}
                        placeholder="What do you think?"
                      />
                    </div>
                    {modalType === "add-comment" && (
                      <>
                        <div className="form-group">
                          <label htmlFor="comment-author">Author User</label>
                          <select
                            id="comment-author"
                            className="form-select"
                            required
                            value={modalData.userId || ""}
                            onChange={(e) => setModalData({ ...modalData, userId: e.target.value })}
                          >
                            {data?.getAllUsers.map((user) => (
                              <option key={user.id} value={user.id}>
                                {user.name}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div className="form-group">
                          <label htmlFor="comment-post">On Post</label>
                          <select
                            id="comment-post"
                            className="form-select"
                            required
                            value={modalData.postId || ""}
                            onChange={(e) => setModalData({ ...modalData, postId: e.target.value })}
                          >
                            {data?.getAllPosts.map((post) => (
                              <option key={post.id} value={post.id}>
                                {post.title}
                              </option>
                            ))}
                          </select>
                        </div>
                      </>
                    )}
                  </>
                )}
              </div>

              <div className="modal-footer">
                <button type="button" className="btn" onClick={() => setModalType("")}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
