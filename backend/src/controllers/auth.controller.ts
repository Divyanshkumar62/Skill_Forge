import { Request, Response } from 'express'
import User from '../models/user.model'
import generateToken from '../utils/generateToken'
import { logActivity } from '../services/activity.service'
import { calculateLevel } from '../services/xp.service'
import {
    isAvatarAccent,
    isProfileTimezone,
    normalizeUserProfile,
    normalizeWebsite,
} from '../utils/profile'

export const publicUser = (user: any) => ({
    id: user._id,
    name: user.name,
    email: user.email,
    xp: user.xp,
    level: user.level,
    coins: user.coins || 0,
    currentStreak: user.currentStreak || 0,
    longestStreak: user.longestStreak || 0,
    streakFreezes: user.streakFreezes || 0,
    xpBoosts: user.xpBoosts || 0,
    lastActivityDate: user.lastActivityDate,
    joinedAt: user.createdAt ? new Date(user.createdAt).toISOString() : null,
    profile: normalizeUserProfile(user.profile),
    profileComplete: Boolean(user.profile?.createdAt),
    badges: user.badges || [],
    equipped: user.equipped || {
        theme: null,
        frame: null,
        title: null,
        backdrop: null,
        badgeTheme: null,
    },
})

export const registerUser = async (req: Request, res: Response): Promise<void> => {
    try {
        const { name, email, password } = req.body;

        const userExists = await User.findOne({ email })
        if(userExists){
            res.status(400).json({ message: "User already exists!" });
        } else{
            const user = await User.create({ name, email, password });
            if (user) {
              res.status(201).json({
                ...publicUser(user),
                token: generateToken(user._id),
              });
            }
        }
    } catch (err){
        console.error(err)
        res.status(500).json({message: "Internal server error"})
    }
}

export const loginUser = async (req: Request, res: Response): Promise<void> => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({ email })
        if(!user){
            res.status(401).json({message: "Please Register first!"})
            return;
        }
        if(await user.comparePassword(password)){
            await logActivity(user._id.toString(), 'login', 'Logged in');
            // Keep derived level consistent with lifetime XP.
            const level = calculateLevel(user.xp || 0);
            if (level !== user.level) {
              user.level = level;
              await user.save();
            }
            res.status(200).json({
                ...publicUser(user),
                token: generateToken(user._id)
            })
        } else {
            res.status(403).json({message: "Invalid Credentials!"})
        }
    } catch (err){
        console.log(err)
        res.status(500).json({message: "Internal server error"})
    }
}

/** Returns the authenticated user's current progress, balance and loadout. */
export const getMe = async (req: Request, res: Response): Promise<void> => {
    try {
        const userId = req.user?._id;
        if (!userId) {
            res.status(401).json({ message: "Unauthorized" });
            return;
        }
        const user = await User.findById(userId).select("-password");
        if (!user) {
            res.status(404).json({ message: "User not found" });
            return;
        }
        res.status(200).json(publicUser(user));
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Internal server error" });
    }
}

/** Creates or updates the authenticated user's profile details. */
export const updateProfile = async (req: Request, res: Response): Promise<void> => {
    try {
        const userId = req.user?._id;
        if (!userId) {
            res.status(401).json({ message: "Unauthorized" });
            return;
        }

        const body = req.body as {
            name?: string;
            headline?: string;
            bio?: string;
            location?: string;
            website?: string;
            timezone?: string;
            avatarAccent?: string;
        };
        const name = String(body.name ?? '').trim();
        const headline = String(body.headline ?? '').trim();
        const bio = String(body.bio ?? '').trim();
        const location = String(body.location ?? '').trim();
        const website = normalizeWebsite(body.website);
        const timezone = body.timezone;
        const avatarAccent = body.avatarAccent;

        if (website === null) {
            res.status(400).json({ message: 'Website must be a valid URL, like https://example.com' });
            return;
        }
        if (!isProfileTimezone(timezone)) {
            res.status(400).json({ message: 'Choose a valid timezone' });
            return;
        }
        if (!isAvatarAccent(avatarAccent)) {
            res.status(400).json({ message: 'Choose a valid avatar color' });
            return;
        }

        const user = await User.findById(userId);
        if (!user) {
            res.status(404).json({ message: "User not found" });
            return;
        }

        const existing = normalizeUserProfile(user.profile);
        const now = new Date();

        user.name = name;
        user.profile = {
            headline,
            bio,
            location,
            website,
            timezone,
            avatarAccent,
            createdAt: existing.createdAt ? new Date(existing.createdAt) : now,
            updatedAt: now,
        };
        user.markModified('profile');
        await user.save();

        res.status(200).json(publicUser(user));
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Internal server error" });
    }
}

/** Changes the authenticated user's password after verifying the current one. */
export const changePassword = async (req: Request, res: Response): Promise<void> => {
    try {
        const userId = req.user?._id;
        if (!userId) {
            res.status(401).json({ message: "Unauthorized" });
            return;
        }

        const { currentPassword, newPassword } = req.body as {
            currentPassword?: string;
            newPassword?: string;
        };
        if (!currentPassword || !newPassword) {
            res.status(400).json({ message: "Current and new password are required" });
            return;
        }

        const user = await User.findById(userId);
        if (!user) {
            res.status(404).json({ message: "User not found" });
            return;
        }

        const matches = await user.comparePassword(currentPassword);
        if (!matches) {
            res.status(400).json({ message: "Current password is incorrect" });
            return;
        }
        if (currentPassword === newPassword) {
            res.status(400).json({ message: "New password must be different from your current password" });
            return;
        }

        user.password = newPassword;
        await user.save();

        res.status(200).json({ message: "Password updated successfully" });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Internal server error" });
    }
}
