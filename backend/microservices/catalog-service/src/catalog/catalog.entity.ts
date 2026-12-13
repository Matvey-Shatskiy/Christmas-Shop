import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('catalog')
export class Catalog {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar' })
  title: string;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  cost: number;

  @Column({ type: 'varchar' })
  description: string;

  @Column({ type: 'varchar', nullable: true })
  image_url: string | null;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  created_at: Date;

  @Column({ type: 'int' })
  quantity: number;

  @Column({ type: 'varchar'})
  category: string;

  @Column({ type: 'varchar'})
  created_by: string;
}