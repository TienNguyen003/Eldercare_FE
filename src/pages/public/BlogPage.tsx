import { Box, Container, Typography, Grid, Card, CardContent, CardMedia, Chip, Avatar, Button } from '@mui/material';
import { useI18n } from '../../i18n';
import PageHero from '../../components/public/PageHero';

function getPosts(language: string) {
  if (language === 'en') {
    return [
      { id: 1, tag: 'Health', title: '10 health warning signs in the elderly to watch for', excerpt: 'Early recognition of unusual health signs helps families respond in time and protect elderly loved ones from serious risks...', author: 'Dr. Nguyen Minh Khoa', date: '01/15/2024', readTime: '5 min', photo: 'https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&w=240&q=75', image: 'https://images.unsplash.com/photo-1576765608535-5f04d1e3dc0b?auto=format&fit=crop&w=800&q=75' },
      { id: 2, tag: 'Nutrition', title: 'A scientific diet for people over 70', excerpt: 'Nutrition plays a key role in maintaining health and quality of life for older adults. Here is what you need to know...', author: 'MSc. Tran Thi Lan', date: '01/10/2024', readTime: '7 min', photo: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=240&q=75', image: 'https://images.unsplash.com/photo-1498837167922-ddd27525d352?auto=format&fit=crop&w=800&q=75' },
      { id: 3, tag: 'Care', title: 'How to care for people with dementia at home', excerpt: 'Dementia is common in older adults. With the right knowledge and patience, families can provide better care...', author: 'Dr. Nguyen Minh Khoa', date: '01/05/2024', readTime: '8 min', photo: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&w=240&q=75', image: 'https://images.unsplash.com/photo-1581579438747-1dc8d17bbce4?auto=format&fit=crop&w=800&q=75' },
      { id: 4, tag: 'Technology', title: 'Applying technology in elderly care and management', excerpt: 'Technology is changing how we care for older adults, from health monitoring to social connection...', author: 'Le Van Hung', date: '01/01/2024', readTime: '6 min', photo: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=240&q=75', image: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=800&q=75' },
      { id: 5, tag: 'Mental health', title: 'Overcoming loneliness and depression in old age', excerpt: 'Loneliness is a silent enemy of older adults. Learn the signs and how families can support emotional well-being...', author: 'MSc. Tran Thi Lan', date: '12/28/2023', readTime: '6 min', photo: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=240&q=75', image: 'https://images.unsplash.com/photo-1516307365426-bea591f05011?auto=format&fit=crop&w=800&q=75' },
      { id: 6, tag: 'Physical therapy', title: 'Simple rehabilitation exercises for older adults', excerpt: 'Gentle, regular exercises help older adults maintain mobility, reduce pain and improve daily quality of life...', author: 'Dr. Nguyen Minh Khoa', date: '12/20/2023', readTime: '5 min', photo: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&w=240&q=75', image: 'https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?auto=format&fit=crop&w=800&q=75' },
    ];
  }
  return [
    { id: 1, tag: 'Sức khỏe', title: '10 dấu hiệu cảnh báo sức khỏe người cao tuổi cần chú ý', excerpt: 'Nhận biết sớm các dấu hiệu bất thường về sức khỏe giúp gia đình kịp thời can thiệp và bảo vệ người thân yêu khỏi những rủi ro nghiêm trọng...', author: 'BS. Nguyễn Minh Khoa', date: '15/01/2024', readTime: '5 phút', photo: 'https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&w=240&q=75', image: 'https://images.unsplash.com/photo-1576765608535-5f04d1e3dc0b?auto=format&fit=crop&w=800&q=75' },
    { id: 2, tag: 'Dinh dưỡng', title: 'Chế độ dinh dưỡng khoa học cho người trên 70 tuổi', excerpt: 'Dinh dưỡng đóng vai trò quan trọng trong việc duy trì sức khỏe và chất lượng cuộc sống cho người cao tuổi. Cùng tìm hiểu những nguyên tắc cơ bản...', author: 'ThS. Trần Thị Lan', date: '10/01/2024', readTime: '7 phút', photo: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=240&q=75', image: 'https://images.unsplash.com/photo-1498837167922-ddd27525d352?auto=format&fit=crop&w=800&q=75' },
    { id: 3, tag: 'Chăm sóc', title: 'Hướng dẫn chăm sóc người cao tuổi bị sa sút trí tuệ tại nhà', excerpt: 'Sa sút trí tuệ là tình trạng phổ biến ở người cao tuổi. Với kiến thức và sự kiên nhẫn đúng cách, gia đình hoàn toàn có thể chăm sóc tốt...', author: 'BS. Nguyễn Minh Khoa', date: '05/01/2024', readTime: '8 phút', photo: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&w=240&q=75', image: 'https://images.unsplash.com/photo-1581579438747-1dc8d17bbce4?auto=format&fit=crop&w=800&q=75' },
    { id: 4, tag: 'Công nghệ', title: 'Ứng dụng công nghệ trong quản lý và chăm sóc người cao tuổi', excerpt: 'Công nghệ đang thay đổi cách chúng ta chăm sóc người cao tuổi, từ giám sát sức khỏe đến kết nối gia đình từ xa...', author: 'Lê Văn Hùng', date: '01/01/2024', readTime: '6 phút', photo: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=240&q=75', image: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=800&q=75' },
    { id: 5, tag: 'Tâm lý', title: 'Vượt qua cô đơn và trầm cảm tuổi già — Hành trình tìm lại niềm vui', excerpt: 'Cô đơn là kẻ thù thầm lặng của người cao tuổi. Tìm hiểu các dấu hiệu và cách gia đình có thể đồng hành cùng người thân...', author: 'ThS. Trần Thị Lan', date: '28/12/2023', readTime: '6 phút', photo: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=240&q=75', image: 'https://images.unsplash.com/photo-1516307365426-bea591f05011?auto=format&fit=crop&w=800&q=75' },
    { id: 6, tag: 'Vật lý trị liệu', title: 'Các bài tập phục hồi chức năng đơn giản cho người cao tuổi', excerpt: 'Vận động nhẹ nhàng mỗi ngày giúp người cao tuổi duy trì khả năng vận động, giảm đau nhức và cải thiện chất lượng cuộc sống...', author: 'BS. Nguyễn Minh Khoa', date: '20/12/2023', readTime: '5 phút', photo: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&w=240&q=75', image: 'https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?auto=format&fit=crop&w=800&q=75' },
  ];
}

export default function BlogPage() {
  const { t, language } = useI18n();
  const posts = getPosts(language);
  return (
    <Box>
      <PageHero
        chip={t('pages.blog.chip')}
        title={t('pages.blog.title')}
        subtitle={t('pages.blog.subtitle')}
        image="https://images.unsplash.com/photo-1576765608535-5f04d1e3dc0b?auto=format&fit=crop&w=1600&q=75"
        fallback="https://images.unsplash.com/photo-1581579438747-1dc8d17bbce4?auto=format&fit=crop&w=1600&q=75"
        fade="linear-gradient(to bottom, rgba(15,23,42,0.58) 0%, rgba(15,23,42,0.75) 100%)"
      />

      <Container maxWidth="lg" sx={{ py: 6 }}>
        <Grid container spacing={3}>
          {posts.map((post, index) => (
            <Grid item xs={12} sm={6} md={index === 0 ? 12 : 4} key={post.id}>
              <Card sx={{ borderRadius: '10px', height: '100%', border: '1px solid', borderColor: 'divider', overflow: 'hidden', transition: 'all 0.2s', '&:hover': { transform: 'translateY(-3px)', boxShadow: 3 } }}>
                <Box sx={{ position: 'relative' }}>
                  <CardMedia component="img" height={index === 0 ? 300 : 180} image={post.image} alt={post.title} />
                  <Box sx={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(11,18,32,0.35) 0%, rgba(11,18,32,0.0) 55%)' }} />
                </Box>
                <CardContent sx={{ p: index === 0 ? 3.5 : 2.5 }}>
                  <Box sx={{ display: 'flex', gap: 1, mb: 1.5, alignItems: 'center' }}>
                    <Chip label={post.tag} size="small" sx={{ bgcolor: '#EDF3EF', color: '#557C68', fontWeight: 600, fontSize: 11 }} />
                    <Typography fontSize={11.5} color="text.secondary">{post.readTime}</Typography>
                  </Box>
                  <Typography fontWeight={700} fontSize={index === 0 ? 22 : 15} lineHeight={1.4} mb={1.5}
                    sx={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                    {post.title}
                  </Typography>
                  <Typography fontSize={13.5} color="text.secondary" lineHeight={1.7} mb={2}
                    sx={{ display: '-webkit-box', WebkitLineClamp: index === 0 ? 3 : 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                    {post.excerpt}
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.2, mb: index === 0 ? 1.5 : 0 }}>
                    <Avatar src={post.photo} sx={{ width: 28, height: 28 }} />
                    <Box>
                      <Typography fontSize={12} fontWeight={600}>{post.author}</Typography>
                      <Typography fontSize={11} color="text.secondary">{post.date}</Typography>
                    </Box>
                    {index === 0 && (
                      <Button size="small" sx={{ ml: 'auto', fontWeight: 700, color: '#557C68' }}>{t('pages.blog.readMore')}</Button>
                    )}
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Container>
    </Box>
  );
}
