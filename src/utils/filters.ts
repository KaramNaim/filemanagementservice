import { Op, Model, ModelStatic } from "sequelize";

/**
 * Generates a dynamic filter object based on the model attributes and input filters.
 * @param model The Sequelize model to extract attribute types.
 * @param filters The filters provided by the user.
 * @returns An object with dynamically generated where conditions.
 */
export const generateDynamicFilters = (
  model: ModelStatic<Model>,
  filters: any
) => {
  const whereClause: any = {};
  const modelAttributes = model.getAttributes(); // Get model attributes dynamically

  Object.keys(filters).forEach((key) => {
    if (modelAttributes[key]) {
      // @ts-ignore
      const attributeType = modelAttributes[key].type.key; // Extract type
      const filterValue = filters[key];

      switch (attributeType) {
        case "STRING":
        case "TEXT":
          if (filterValue === "") break;
          whereClause[key] = { [Op.iLike]: `%${filterValue}%` }; // Case-insensitive partial match
          break;

        case "UUID":
          whereClause[key] = { [Op.eq]: `${filterValue}` }; // Case-insensitive partial match
          break;
        case "INTEGER":
        case "BIGINT":
        case "FLOAT":
        case "DECIMAL":
          if (typeof filterValue === "object") {
            // Handle if it's a range filter (e.g. { from: 10, to: 20 })
            if (filterValue.from && filterValue.to) {
              whereClause[key] = {
                [Op.between]: [filterValue.from, filterValue.to],
              };
            } else if (filterValue.from) {
              whereClause[key] = { [Op.gte]: filterValue.from }; // Greater than or equal to 'from'
            } else if (filterValue.to) {
              whereClause[key] = { [Op.lte]: filterValue.to }; // Less than or equal to 'to'
            }
          } else {
            whereClause[key] = { [Op.eq]: filterValue }; // Exact match for numbers
          }
          break;

        case "BOOLEAN":
          whereClause[key] = {
            [Op.eq]: filterValue === "true" || filterValue === true,
          };
          break;

        case "DATE":
        case "DATEONLY":
          if (filterValue.from && filterValue.to) {
            whereClause[key] = {
              [Op.between]: [
                new Date(filterValue.from),
                new Date(filterValue.to),
              ],
            };
          } else if (filterValue.from) {
            whereClause[key] = { [Op.gte]: new Date(filterValue.from) };
          } else if (filterValue.to) {
            whereClause[key] = { [Op.lte]: new Date(filterValue.to) };
          }
          break;

        default:
          whereClause[key] = { [Op.eq]: filterValue }; // Default case for unknown types
          break;
      }
    }
  });

  return whereClause;
};
