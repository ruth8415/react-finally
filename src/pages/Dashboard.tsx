import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import {
  Container,
  Grid,
  Card,
  CardContent,
  CardActions,
  Typography,
  Button,
  Box,
  Paper,
} from '@mui/material';
import {
  AddCircle as AddCircleIcon,
  ListAlt as ListAltIcon,
  AdminPanelSettings as AdminIcon,
  Assignment as AssignmentIcon,
} from '@mui/icons-material';

const Dashboard = () => {
    const authContext = useContext(AuthContext);

    if (!authContext) return null;

    const { state } = authContext;
    const { user } = state;

    const dashboardContent = {
        customer: {
            title: 'מה נוכל לעזור לך היום?',
            cards: [
                { 
                    title: 'פתיחת פנייה חדשה', 
                    desc: 'יש לך בעיה או שאלה? נשמח לעזור!', 
                    link: '/tickets/new', 
                    btnText: 'פתח פנייה',
                    icon: <AddCircleIcon sx={{ fontSize: 48 }} />,
                    color: '#6ee7b7'
                },
                { 
                    title: 'הפניות שלי', 
                    desc: 'צפה בכל הפניות שפתחת', 
                    link: '/tickets', 
                    btnText: 'צפה בפניות',
                    icon: <ListAltIcon sx={{ fontSize: 48 }} />,
                    color: '#10b981'
                }
            ]
        },
        agent: {
            title: 'משימות ממתינות לטיפולך',
            cards: [
                { 
                    title: 'פניות לטיפול', 
                    desc: 'צפה בפניות שהוקצו אליך', 
                    link: '/tickets', 
                    btnText: 'צפה בפניות',
                    icon: <AssignmentIcon sx={{ fontSize: 48 }} />,
                    color: '#10b981'
                }
            ]
        },
        admin: {
            title: 'ניהול מערכת התמיכה',
            cards: [
                { 
                    title: 'ניהול כל הפניות', 
                    desc: 'גישה מלאה לכל הפניות במערכת', 
                    link: '/tickets', 
                    btnText: 'נהל פניות',
                    icon: <ListAltIcon sx={{ fontSize: 48 }} />,
                    color: '#34d399'
                },
                { 
                    title: 'לוח ניהול', 
                    desc: 'ניהול משתמשים, סטטוסים ועדיפויות', 
                    link: '/admin', 
                    btnText: 'לוח ניהול',
                    icon: <AdminIcon sx={{ fontSize: 48 }} />,
                    color: '#10b981'
                }
            ]
        }
    };

    const content = dashboardContent[user?.role as keyof typeof dashboardContent] || dashboardContent.customer;

    return (
        <Box
            sx={{
                minHeight: 'calc(100vh - 64px)',
                background: 'linear-gradient(135deg, #f3f4f6 0%, #e5e7eb 100%)',
                py: 6,
            }}
        >
            <Container maxWidth="lg">
                <Paper
                    elevation={3}
                    sx={{
                        p: 5,
                        mb: 5,
                        textAlign: 'center',
                        background: 'linear-gradient(135deg, #047857 0%, #34d399 100%)',
                        color: 'white',
                        borderRadius: 3,
                    }}
                >
                    <Typography variant="h3" component="h1" fontWeight={700} gutterBottom>
                        שלום, {user?.name}
                    </Typography>
                    <Typography variant="h6" sx={{ opacity: 0.9, mb: 3 }}>
                        ברוכים הבאים למערכת HelpDesk Pro
                    </Typography>
                    <Typography variant="h5" sx={{ fontWeight: 500 }}>
                        {content.title}
                    </Typography>
                </Paper>

                <Grid container spacing={4} justifyContent="center">
                    {content.cards.map((card, index) => (
                        <Grid item xs={12} sm={6} md={4} key={index}>
                            <Card
                                elevation={4}
                                sx={{
                                    height: '100%',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    transition: 'all 0.3s ease',
                                    '&:hover': {
                                        transform: 'translateY(-8px)',
                                        boxShadow: 8,
                                    },
                                }}
                            >
                                <CardContent sx={{ flexGrow: 1, textAlign: 'center', pt: 4 }}>
                                    <Box
                                        sx={{
                                            display: 'inline-flex',
                                            p: 2,
                                            borderRadius: '50%',
                                            bgcolor: `${card.color}20`,
                                            color: card.color,
                                            mb: 2,
                                        }}
                                    >
                                        {card.icon}
                                    </Box>
                                    <Typography variant="h5" component="h2" fontWeight={700} gutterBottom>
                                        {card.title}
                                    </Typography>
                                    <Typography variant="body1" color="text.secondary">
                                        {card.desc}
                                    </Typography>
                                </CardContent>
                                <CardActions sx={{ p: 3, pt: 0 }}>
                                    <Button
                                        component={Link}
                                        to={card.link}
                                        variant="contained"
                                        fullWidth
                                        size="large"
                                        sx={{
                                            bgcolor: card.color,
                                            '&:hover': {
                                                bgcolor: card.color,
                                                filter: 'brightness(0.9)',
                                            },
                                        }}
                                    >
                                        {card.btnText}
                                    </Button>
                                </CardActions>
                            </Card>
                        </Grid>
                    ))}
                </Grid>
            </Container>
        </Box>
    );
};

export default Dashboard;
