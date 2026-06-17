import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx";
import "./index.css";
import { ApolloClient, InMemoryCache } from "@apollo/client";
import { ApolloProvider } from "@apollo/client/react";

// Initialize Apollo Client
const client = new ApolloClient({
  uri: "http://localhost:4000/",
  cache: new InMemoryCache({
    typePolicies: {
      Query: {
        fields: {
          getAllUsers: {
            merge(existing, incoming) {
              return incoming;
            }
          },
          getAllPosts: {
            merge(existing, incoming) {
              return incoming;
            }
          },
          getAllComments: {
            merge(existing, incoming) {
              return incoming;
            }
          }
        }
      }
    }
  })
});

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <ApolloProvider client={client}>
      <App />
    </ApolloProvider>
  </React.StrictMode>
);
