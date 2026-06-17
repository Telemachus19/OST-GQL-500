// Using native global fetch (available in Node.js v18+)

async function runVerification() {
  const query = `
    query TestAll {
      getAllUsers {
        id
        name
        email
        posts {
          id
          title
          comments {
            id
            text
          }
        }
      }
      getAllPosts {
        id
        title
        user {
          name
        }
      }
    }
  `;

  console.log("Sending verification request to http://localhost:4000/ ...");

  try {
    const res = await fetch("http://localhost:4000/", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ query }),
    });

    const result = await res.json();
    console.log("Status Code:", res.status);
    console.log("Response Data:", JSON.stringify(result, null, 2));
    
    if (result.data && result.data.getAllUsers && result.data.getAllPosts) {
      console.log("\n✅ GraphQL Backend Verification SUCCESSFUL!");
    } else {
      console.log("\n❌ GraphQL Backend Verification FAILED (unexpected structure).");
    }
  } catch (error) {
    console.error("\n❌ GraphQL Backend Verification FAILED (could not connect):", error.message);
  }
}

runVerification();
