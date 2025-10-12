import { PostCard } from '../post-card';

export default function PostCardExample() {
  return (
    <div className="p-6 bg-background max-w-xl">
      <PostCard
        id="1"
        content="The future of AI isn't just about technology—it's about how we integrate it into our daily workflows to create meaningful impact. Here are my top 3 insights from building AI products... 🚀"
        status="draft"
        personaName="Dan Cook"
        onEdit={(id) => console.log('Edit post', id)}
        onDelete={(id) => console.log('Delete post', id)}
        onPublish={(id) => console.log('Publish post', id)}
      />
    </div>
  );
}
