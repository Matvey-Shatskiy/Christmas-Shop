import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('catalog')
export class Catalog {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'title', type: 'varchar' })
  title: string;

  @Column({ name: 'cost', type: 'decimal', precision: 10, scale: 2 })
  cost: number;

  @Column({ name: 'description', type: 'varchar' })
  description: string;

  @Column({ name: 'image_url', type: 'varchar', nullable: true })
  imageUrl: string | null;

  @Column({ name: 'created_at', type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  createdAt: Date;

  @Column({ type: 'int' })
  quantity: number;

  @Column({ type: 'varchar' })
  category: string;

  @Column({ name: 'created_by', type: 'varchar' })
  createdBy: string;
}
