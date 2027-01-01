/** Sends `id` instead of `_id`, and leaves out Mongoose's version field. */
export const jsonOptions = {
  virtuals: true,
  versionKey: false,
  transform: (_doc: unknown, ret: object) => {
    const json = ret as Record<string, unknown>;
    json.id = String(json._id);
    delete json._id;
    return json;
  },
};
