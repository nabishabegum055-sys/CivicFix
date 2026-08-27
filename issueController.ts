import { Request, Response } from 'express';
import { dataStore } from '../services/dataStore.js';
import { AuthRequest } from '../middleware/auth.js';

export async function getIssues(req: Request, res: Response) {
  try {
    const {
      status,
      category,
      priority,
      search,
      reportedBy,
      assignedDepartment,
      assignedOfficer,
      sortBy,
      limit,
      skip,
    } = req.query;

    const result = await dataStore.getIssues({
      status: status as string,
      category: category as string,
      priority: priority as string,
      search: search as string,
      reportedBy: reportedBy as string,
      assignedDepartment: assignedDepartment as string,
      assignedOfficer: assignedOfficer as string,
      sortBy: sortBy as string,
      limit: limit ? parseInt(limit as string, 10) : 50,
      skip: skip ? parseInt(skip as string, 10) : 0,
    });

    return res.json(result);
  } catch (error: any) {
    console.error('getIssues error:', error);
    return res.status(500).json({ message: 'Error retrieving civic issues.', error: error.message });
  }
}

export async function getIssueById(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const issue = await dataStore.getIssueById(id);

    if (!issue) {
      return res.status(404).json({ message: 'Civic issue not found.' });
    }

    const comments = await dataStore.getCommentsByIssue(id);
    const histories = await dataStore.getHistoriesByIssue(id);

    return res.json({
      issue,
      comments,
      histories,
    });
  } catch (error: any) {
    console.error('getIssueById error:', error);
    return res.status(500).json({ message: 'Error retrieving issue details.', error: error.message });
  }
}

export async function createIssue(req: AuthRequest, res: Response) {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'Authentication required to report issues.' });
    }

    const {
      title,
      description,
      category,
      images,
      location,
      address,
      ward,
      priority,
      priorityScore,
      aiAnalysis,
    } = req.body;

    if (!title || !description || !address) {
      return res.status(400).json({ message: 'Title, description, and location address are required.' });
    }

    const coordinates = location?.coordinates || [-122.4194, 37.7749];

    const newIssue = await dataStore.createIssue({
      title,
      description,
      category: category || 'Other',
      images: images || [],
      location: {
        type: 'Point',
        coordinates: [coordinates[0] || -122.4194, coordinates[1] || 37.7749],
      },
      address,
      ward: ward || 'Ward 14',
      status: 'Reported',
      priority: priority || 'Medium',
      priorityScore: priorityScore || 50,
      reportedBy: req.user.id,
      reporterName: req.user.name,
      aiAnalysis: aiAnalysis || null,
    });

    return res.status(201).json({
      message: 'Civic issue reported successfully.',
      issue: newIssue,
    });
  } catch (error: any) {
    console.error('createIssue error:', error);
    return res.status(500).json({ message: 'Failed to create civic issue.', error: error.message });
  }
}

export async function checkNearbyDuplicates(req: Request, res: Response) {
  try {
    const { lat, lon, category, radius } = req.query;

    if (!lat || !lon) {
      return res.status(400).json({ message: 'Latitude and Longitude query parameters are required.' });
    }

    const latitude = parseFloat(lat as string);
    const longitude = parseFloat(lon as string);
    const radiusMeters = radius ? parseFloat(radius as string) : 500;

    const duplicates = await dataStore.findNearbyDuplicates(latitude, longitude, category as string, radiusMeters);

    return res.json({
      count: duplicates.length,
      hasDuplicates: duplicates.length > 0,
      duplicates,
    });
  } catch (error: any) {
    console.error('checkNearbyDuplicates error:', error);
    return res.status(500).json({ message: 'Error checking for duplicate issues.', error: error.message });
  }
}

export async function toggleUpvote(req: AuthRequest, res: Response) {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'Authentication required to upvote.' });
    }

    const { id } = req.params;
    const result = await dataStore.toggleUpvote(id, req.user.id);

    if (!result) {
      return res.status(404).json({ message: 'Issue not found.' });
    }

    return res.json(result);
  } catch (error: any) {
    return res.status(500).json({ message: 'Error toggling upvote.', error: error.message });
  }
}

export async function toggleFollow(req: AuthRequest, res: Response) {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'Authentication required to follow.' });
    }

    const { id } = req.params;
    const result = await dataStore.toggleFollow(id, req.user.id);

    if (!result) {
      return res.status(404).json({ message: 'Issue not found.' });
    }

    return res.json(result);
  } catch (error: any) {
    return res.status(500).json({ message: 'Error toggling follow.', error: error.message });
  }
}

export async function addComment(req: AuthRequest, res: Response) {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'Authentication required to comment.' });
    }

    const { id } = req.params;
    const { content } = req.body;

    if (!content || !content.trim()) {
      return res.status(400).json({ message: 'Comment content cannot be empty.' });
    }

    const user = await dataStore.findUserById(req.user.id);

    const comment = await dataStore.addComment({
      issueId: id,
      user: req.user.id,
      userName: req.user.name,
      userRole: req.user.role,
      userAvatar: user?.avatar || '',
      content: content.trim(),
    });

    return res.status(201).json({
      message: 'Comment added successfully.',
      comment,
    });
  } catch (error: any) {
    return res.status(500).json({ message: 'Error adding comment.', error: error.message });
  }
}
