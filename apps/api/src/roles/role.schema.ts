import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { HydratedDocument } from "mongoose";
import { RoleScope } from "@chowk/shared";

export type RoleDocument = HydratedDocument<Role>;

@Schema({ collection: "roles", timestamps: true })
export class Role {
  @Prop({ type: String, required: true, trim: true })
  name!: string;

  @Prop({ type: String, required: true, unique: true, lowercase: true, trim: true })
  slug!: string;

  @Prop({ type: String, default: "", trim: true })
  description!: string;

  @Prop({ type: String, enum: Object.values(RoleScope), required: true, index: true })
  scope!: RoleScope;

  @Prop({ type: [String], default: [] })
  permissions!: string[];

  @Prop({ type: Boolean, default: false })
  isSystem!: boolean;

  createdAt!: Date;
  updatedAt!: Date;
}

export const RoleSchema = SchemaFactory.createForClass(Role);
