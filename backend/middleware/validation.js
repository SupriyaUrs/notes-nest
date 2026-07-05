export const validateNote = (req, res, next) => {
  const { title, description, category } = req.body;
  const errors = {};

  if (!title || typeof title !== 'string' || title.trim() === '') {
    errors.title = 'Title is required';
  }
  if (!description || typeof description !== 'string' || description.trim() === '') {
    errors.description = 'Description is required';
  }
  if (!category || typeof category !== 'string' || category.trim() === '') {
    errors.category = 'Category is required';
  }

  if (Object.keys(errors).length > 0) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors,
    });
  }

  next();
};
