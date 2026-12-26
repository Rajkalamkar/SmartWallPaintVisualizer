const UserSession = require("../models/userSession");

// Start a new user session
exports.startSession = async (req, res) => {
  try {
    const session = await UserSession.create({
      user: req.user.id,
      startedAt: new Date(),
      lastActivityAt: new Date(),
      status: "active"
    });

    res.status(201).json({
      message: "Session started successfully",
      sessionId: session._id
    });
  } catch (error) {
    console.error("Start Session Error:", error);
    res.status(500).json({
      message: "Unable to start session"
    });
  }
};

// Update the last activity time
exports.updateSessionActivity = async (req, res) => {
  try {
    const session = await UserSession.findOne({
      user: req.user.id,
      status: "active"
    }).sort({ startedAt: -1 });

    if (!session) {
      return res.status(404).json({
        message: "No active session found"
      });
    }

    const now = new Date();

    // Close sessions that have been inactive for more than 30 minutes
    const inactiveMinutes =
      (now - session.lastActivityAt) / (1000 * 60);

    if (inactiveMinutes > 30) {
      session.endedAt = session.lastActivityAt;
      session.durationSeconds = Math.max(
        0,
        Math.floor((session.endedAt - session.startedAt) / 1000)
      );
      session.status = "expired";

      await session.save();

      return res.status(401).json({
        message: "Session expired due to inactivity"
      });
    }

    session.lastActivityAt = now;
    await session.save();

    res.json({
      message: "Session activity updated"
    });
  } catch (error) {
    console.error("Update Session Error:", error);
    res.status(500).json({
      message: "Unable to update session activity"
    });
  }
};

// End session during logout
exports.endSession = async (req, res) => {
  try {
    const session = await UserSession.findOne({
      user: req.user.id,
      status: "active"
    }).sort({ startedAt: -1 });

    if (!session) {
      return res.json({
        message: "No active session found"
      });
    }

    const now = new Date();

    session.endedAt = now;
    session.lastActivityAt = now;
    session.durationSeconds = Math.max(
      0,
      Math.floor((now - session.startedAt) / 1000)
    );
    session.status = "completed";

    await session.save();

    res.json({
      message: "Session ended successfully",
      durationSeconds: session.durationSeconds
    });
  } catch (error) {
    console.error("End Session Error:", error);
    res.status(500).json({
      message: "Unable to end session"
    });
  }
};
