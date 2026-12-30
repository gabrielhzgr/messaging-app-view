class API {
  constructor(baseUrl) {
    this.baseUrl = baseUrl;
  }

  getHeaders() {
    const token = localStorage.getItem("token");
    const headers = { "Content-Type": "application/json" };
    if (token) {
      const jwt = JSON.parse(token).token;
      headers["Authorization"] = `Bearer ${jwt}`;
    }

    return headers;
  }
}

class User extends API {
  constructor(baseUrl) {
    super(baseUrl);
  }

  async login(credentials) {
    const url = `${this.baseUrl}/users/login`;
    const response = await fetch(url, {
      method: "POST",
      body: JSON.stringify(credentials),
      headers: {
        "Content-Type": "application/json",
      },
    });

    console.log(this.baseUrl);

    if (response.status == 200) {
      const { user, token } = await response.json();
      return { user, token };
    } else {
      let error = await response.json();
      return {
        error: Object.assign(
          new Response(error.name, {
            status: response.status,
            statusText: error.error,
          }),
          { name: error.name },
        ),
      };
    }
  }

  async signup(username, name, lastName, password, profilePic) {
    const url = `${this.baseUrl}/users/signup`;
    const formData = new FormData();
    formData.append("username", username);
    formData.append("name", name);
    formData.append("lastName", lastName);
    formData.append("password", password);
    formData.append("profilePic", profilePic);
    const response = await fetch(url, {
      method: "POST",
      body: formData,
    });

    if (response.status == 200) {
      const { user, token } = await response.json();
      return { user, token };
    } else {
      let error = await response.json();
      return {
        error: Object.assign(
          new Response(error.name, {
            status: response.status,
            statusText: error.error,
          }),
          { name: error.name },
        ),
      };
    }
  }

  async getUsers(username) {
    const url = `${this.baseUrl}/users?username=${username}`;
    const response = await fetch(url, {
      headers: this.getHeaders(),
      method: "GET",
    });
    if (response.status == 200) {
      const { users } = await response.json();
      return { users };
    } else {
      let error = await response.json();
      return {
        error: Object.assign(
          new Response(error.name, {
            status: response.status,
            statusText: error.error,
          }),
          { name: error.name },
        ),
      };
    }
  }

  async updateUser(id, username, name, lastName, profilePic) {
    const url = `${this.baseUrl}/users/${id}`;
    const formData = new FormData();
    formData.append("username", username);
    formData.append("name", name);
    formData.append("lastName", lastName);
    formData.append("profilePic", profilePic);
    const token = localStorage.getItem("token");
    const jwt = JSON.parse(token).token;
    const response = await fetch(url, {
      headers: { Authorization: `Bearer ${jwt}` },
      method: "PUT",
      body: formData,
    });

    if (response.status == 200) {
      const result = await response.json();
      return result;
    } else {
      let error = await response.json();
      return {
        error: Object.assign(
          new Response(error.name, {
            status: response.status,
            statusText: error.error,
          }),
          { name: error.name },
        ),
      };
    }
  }
}

class Messages extends API {
  constructor(baseUrl) {
    super(baseUrl);
  }

  async uploadImage(toId, image, caption = "") {
    const url = `${this.baseUrl}/messages?kind=image&toId=${toId}`;
    const formData = new FormData();
    formData.append("image", image);
    formData.append("caption", caption);
    const token = localStorage.getItem("token");
    const jwt = JSON.parse(token).token;
    const response = await fetch(url, {
      headers: { Authorization: `Bearer ${jwt}` },
      method: "POST",
      body: formData,
    });

    if (response.status == 200) {
      const result = await response.json();
      return result;
    } else {
      let error = await response.json();
      return {
        error: Object.assign(
          new Response(error.name, {
            status: response.status,
            statusText: error.error,
          }),
          { name: error.name },
        ),
      };
    }
  }

  async getMessages() {
    const url = `${this.baseUrl}/messages/`;
    const response = await fetch(url, {
      headers: this.getHeaders(),
    });

    if (response.status == 200) {
      const { messages } = await response.json();
      return { messages };
    } else {
      let error = await response.json();
      return {
        error: Object.assign(
          new Response(error.name, {
            status: response.status,
            statusText: error.error,
          }),
          { name: error.name },
        ),
      };
    }
  }
}

const baseUrl = import.meta.env.VITE_MESSAGING_API;
const user = new User(baseUrl);
const messages = new Messages(baseUrl);

export default { user, messages };
