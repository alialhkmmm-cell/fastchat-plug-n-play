import type { NextRequest } from 'next/server';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

// Simple in-memory database (clears on deployment)
let usersDB: Map<string, any> = new Map();
let serversDB: Map<string, any> = new Map();
let serversFreqDB: Map<string, number[]> = new Map();

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { action ...rest } = body;

    switch (action) {
      case 'register':
        return await register(body);

      case 'login':
        return await login(body);

      case 'getUser':
        return await getUser(body);

      case 'uploadAvatar':
        return await uploadAvatar(req);

      case 'getServers':
        return await getServers(body);

      case 'createServer':
        return await createServer(body);

      case 'getServer':
        return await getServer({ ...body, serverId: body.serverId });

      case 'inviteToServer':
        return await inviteToServer(body);

      default:
        return Response.json({ error: 'Invalid action' }, { status: 400 });
    }
  } catch (error) {
    return Response.json({ error: 'Server error' }, { status: 500 });
  }
}

async function register(body: any) {
  const { username, password } = body;

  if (!username || !password) {
    return Response.json({ error: 'Username and password required' }, { status: 400 });
  }

  if (usersDB.has(username.toLowerCase())) {
    return Response.json({ error: 'Username taken' }, { status: 400 });
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  const userId = Date.now().toString();

  usersDB.set(username.toLowerCase(), {
    id: userId,
    username,
    password: hashedPassword,
    avatar: null,
    displayName: username,
    online: false
  });

  // Create personal server
  const serverId = `server-${userId}-${Date.now()}`;
  serversDB.set(serverId, {
    id: serverId,
    name: 'MyRooms',
    creatorId: userId,
    isPersonal: true,
    guests: [userId],
    createdAt: new Date().toISOString()
  });

  const token = jwt.sign({ userId }, process.env.JWT_SECRET!, { expiresIn: '7d' });

  return Response.json({
    user: {
      id: userId,
      username,
      avatar: null,
      displayName: username
    },
    token
  });
}

async function login(body: any) {
  const { username, password } = body;

  const user = usersDB.get(username.toLowerCase());
  if (!user) {
    return Response.json({ error: 'Invalid credentials' }, { status: 401 });
  }

  const validPassword = await bcrypt.compare(password, user.password);
  if (!validPassword) {
    return Response.json({ error: 'Invalid credentials' }, { status: 401 });
  }

  const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET!, { expiresIn: '7d' });

  return Response.json({
    user: {
      id: user.id,
      username: user.username,
      avatar: user.avatar,
      displayName: user.displayName
    },
    token
  });
}

async function getUser(body: any) {
  const { token } = body;

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as any;
    const user = usersDB.get(decoded.userId);

    if (!user) {
      return Response.json({ error: 'User not found' }, { status: 404 });
    }

    return Response.json({
      id: user.id,
      username: user.username,
      avatar: user.avatar,
      displayName: user.displayName
    });
  } catch (error) {
    return Response.json({ error: 'Invalid token' }, { status: 401 });
  }
}

async function uploadAvatar(req: NextRequest) {
  // Create uploads directory if needed
  // In serverless Vercel, this would require a proper storage solution
  return Response.json({ error: 'Avatar upload requires Cloudinary integration' }, { status: 501 });
}

async function getServers(body: any) {
  const { token } = body;

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as any;
    const user = usersDB.get(decoded.userId);

    if (!user) {
      return Response.json({ error: 'User not found' }, { status: 404 });
    }

    const userServers = Array.from(serversDB.values()).filter(server => {
      if (server.isPersonal) return true;
      return server.guests.includes(decoded.userId);
    });

    return Response.json(userServers);
  } catch (error) {
    return Response.json({ error: 'Invalid token' }, { status: 401 });
  }
}

async function createServer(body: any) {
  const { token, name, isPrivate } = body;

  if (!name || name.length < 2 || name.length > 30) {
    return Response.json({ error: 'Server name invalid' }, { status: 400 });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as any;
    const user = usersDB.get(decoded.userId);

    if (!user) {
      return Response.json({ error: 'User not found' }, { status: 404 });
    }

    const serverId = `server-${Date.now()}`;
    const friendLimit = (isPrivate && usersDB.size > 100) ? 50 : usersDB.size;

    serversDB.set(serverId, {
      id: serverId,
      name,
      creatorId: decoded.userId,
      isPrivate: isPrivate || false,
      guestLimit: friendLimit,
      guests: [decoded.userId],
      createdAt: new Date().toISOString()
    });

    return Response.json(serversDB.get(serverId));
  } catch (error) {
    return Response.json({ error: 'Invalid token' }, { status: 401 });
  }
}

async function getServer(body: any) {
  const { token, serverId } = body;

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as any;
    const server = serversDB.get(serverId);

    if (!server) {
      return Response.json({ error: 'Server not found' }, { status: 404 });
    }

    if (server.isPersonal) {
      const user = usersDB.get(decoded.userId);
      if (!user) return Response.json({ error: 'User not found' }, { status: 404 });
    } else if (!server.guests.includes(decoded.userId)) {
      return Response.json({ error: 'Access denied' }, { status: 403 });
    }

    return Response.json(server);
  } catch (error) {
    return Response.json({ error: 'Invalid token' }, { status: 401 });
  }
}

async function inviteToServer(body: any) {
  const { token, serverId, username } = body;

  if (!username) {
    return Response.json({ error: 'Username required' }, { status: 400 });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as any;
    const invitedUser = usersDB.get(username.toLowerCase());

    if (!invitedUser) {
      return Response.json({ error: 'User not found' }, { status: 404 });
    }

    const server = serversDB.get(serverId);
    if (!server) {
      return Response.json({ error: 'Server not found' }, { status: 404 });
    }

    // Logic would go here
    // In serverless, this would be more complex

    return Response.json({ message: 'Invitation sent' });
  } catch (error) {
    return Response.json({ error: 'Invalid token' }, { status: 401 });
  }
}
