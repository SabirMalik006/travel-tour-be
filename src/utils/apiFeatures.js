/**
 * APIFeatures — chainable query helper
 * Usage: new APIFeatures(Model.find(), req.query).filter().sort().paginate().fields()
 */
export class APIFeatures {
  constructor(query, queryString) {
    this.query       = query;
    this.queryString = queryString;
  }

  filter() {
    const queryObj   = { ...this.queryString };
    const excluded   = ['page', 'sort', 'limit', 'fields', 'search'];
    excluded.forEach(f => delete queryObj[f]);

    // Advanced filters: gte, gt, lte, lt  →  $gte, $gt, $lte, $lt
    let queryStr = JSON.stringify(queryObj);
    queryStr = queryStr.replace(/\b(gte|gt|lte|lt)\b/g, m => `$${m}`);
    this.query = this.query.find(JSON.parse(queryStr));
    return this;
  }

  search(fields = ['title', 'country', 'description']) {
    if (this.queryString.search) {
      const regex = { $regex: this.queryString.search, $options: 'i' };
      this.query  = this.query.find({ $or: fields.map(f => ({ [f]: regex })) });
    }
    return this;
  }

  sort() {
    if (this.queryString.sort) {
      const sortBy = this.queryString.sort.split(',').join(' ');
      this.query   = this.query.sort(sortBy);
    } else {
      this.query = this.query.sort('-createdAt');
    }
    return this;
  }

  fields() {
    if (this.queryString.fields) {
      const fields = this.queryString.fields.split(',').join(' ');
      this.query   = this.query.select(fields);
    } else {
      this.query = this.query.select('-__v');
    }
    return this;
  }

  paginate() {
    const page  = parseInt(this.queryString.page)  || 1;
    const limit = parseInt(this.queryString.limit) || 10;
    const skip  = (page - 1) * limit;
    this.query  = this.query.skip(skip).limit(limit);
    this.page   = page;
    this.limit  = limit;
    return this;
  }
}
