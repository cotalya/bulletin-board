export interface Ad{
    id?: string;
    title: string;
    description: string;
    category: string;
    price?: number;
    image?: string;
    ownerId?: string;
    createdAt?: Date;
    latitude?: number;
    longitude?: number;
}