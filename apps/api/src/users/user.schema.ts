import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { HydratedDocument, Types } from "mongoose";
import { UserStatus } from "@chowk/shared";

export type UserDocument = HydratedDocument<User>;

@Schema({ collection: "users", timestamps: true })
export class User {
  @Prop({ type: String, required: true, lowercase: true, trim: true })
  email!: string;

  @Prop({ type: String, trim: true })
  phone?: string | undefined;

  @Prop({ type: String, enum: ["ADMIN", "SELF"], default: "ADMIN" })
  registeredVia!: "ADMIN" | "SELF";

  @Prop({ type: String, maxlength: 500 })
  registrationNote?: string;

  @Prop({ type: Date, default: null })
  phoneVerifiedAt!: Date | null;

  @Prop({ type: String, required: true })
  passwordHash!: string;

  @Prop({ type: String, required: true, trim: true })
  name!: string;

  @Prop({
    type: String,
    enum: Object.values(UserStatus),
    default: UserStatus.ACTIVE,
    index: true,
  })
  status!: UserStatus;

  @Prop({ type: Types.ObjectId, default: null, index: true })
  shopId!: Types.ObjectId | null;

  @Prop({ type: [Types.ObjectId], default: [] })
  roleIds!: Types.ObjectId[];

  @Prop({ type: [String], default: [] })
  grantedPermissions!: string[];

  @Prop({ type: [String], default: [] })
  deniedPermissions!: string[];

  @Prop({ type: Date, default: null })
  lastLoginAt!: Date | null;

  @Prop({ type: Date, default: null, index: true })
  deletedAt!: Date | null;

  createdAt!: Date;
  updatedAt!: Date;
}

export const UserSchema = SchemaFactory.createForClass(User);

UserSchema.index(
  { email: 1 },
  {
    unique: true,
    partialFilterExpression: { deletedAt: { $type: "null" } },
  },
);

UserSchema.index(
  { phone: 1 },
  {
    unique: true,
    partialFilterExpression: { deletedAt: { $type: "null" }, phone: { $type: "string" } },
  },
);
