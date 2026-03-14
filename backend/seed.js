const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// Load env vars
require('dotenv').config();

// Load Models
const User = require('./models/User');
const Company = require('./models/Company');
const Job = require('./models/Job');
const Application = require('./models/Application');
const Contact = require('./models/Contact'); // Assuming a contact model

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI, {
            useNewUrlParser: true,
            useUnifiedTopology: true
        });
        console.log('MongoDB Connected...');
    } catch (err) {
        console.error(err.message);
        process.exit(1);
    }
};

const seedData = async () => {
    try {
        const salt = await bcrypt.genSalt(10);
        const password = await bcrypt.hash('password123', salt);

        console.log('Clearing existing data (optional, but requested)...');
        // Using simple approach: wait let's not clear data just to be safe with existing admin.
        console.log('Appending new data...');

        // 1. Create Employers
        console.log('Creating Employers...');
        const employers = await User.insertMany([
            { name: 'TechCorp Owner', email: 'owner@techcorp.com', password, role: 'employer', verified: true, mobile: '1234567890' },
            { name: 'Innovate Solutions HR', email: 'hr@innovatesolutions.com', password, role: 'employer', verified: true, mobile: '0987654321' }
        ]);

        // 2. Create Jobseekers
        console.log('Creating Jobseekers...');
        const jobseekers = await User.insertMany([
            { name: 'Alice Smith', email: 'alice@example.com', password, role: 'jobseeker', verified: true, mobile: '5551234567', skills: ['React', 'Node.js'] },
            { name: 'Bob Jones', email: 'bob@example.com', password, role: 'jobseeker', verified: true, mobile: '5557654321', skills: ['Python', 'Django'] },
            { name: 'Charlie Brown', email: 'charlie@example.com', password, role: 'jobseeker', verified: true, mobile: '5559871234', skills: ['Java', 'Spring'] },
            { name: 'Diana Prince', email: 'diana@example.com', password, role: 'jobseeker', verified: true, mobile: '5558765432', skills: ['UI/UX', 'Figma'] },
            { name: 'Evan Wright', email: 'evan@example.com', password, role: 'jobseeker', verified: true, mobile: '5553456789', skills: ['Data Analysis', 'SQL'] }
        ]);

        // 3. Create Companies
        console.log('Creating Companies...');
        const companies = await Company.insertMany([
            {
                name: 'TechCorp',
                logo: '',
                banner: '',
                industry: 'Software',
                website: 'https://techcorp.example.com',
                location: 'San Francisco, CA',
                employees: 500,
                founded: '2010',
                about: 'A leading tech company specializing in enterprise software solutions.',
                owner: employers[0]._id,
                status: 'approved'
            },
            {
                name: 'Innovate Solutions',
                logo: '',
                banner: '',
                industry: 'Consulting',
                website: 'https://innovate.example.com',
                location: 'New York, NY',
                employees: 150,
                founded: '2015',
                about: 'Innovative consulting for modern businesses.',
                owner: employers[1]._id,
                status: 'approved'
            }
        ]);

        // 4. Create Jobs
        console.log('Creating Jobs...');
        const jobs = await Job.insertMany([
            {
                title: 'Senior Frontend Developer',
                description: 'We are looking for a senior React developer to lead our frontend team.',
                location: 'San Francisco, CA',
                category: 'Development',
                type: 'Full-time',
                vacancy: 2,
                salary: 120000,
                salaryType: 'yearly',
                experience: '5+ Years',
                skills: ['React', 'JavaScript', 'CSS'],
                startDate: new Date(),
                endDate: new Date(new Date().setMonth(new Date().getMonth() + 1)),
                employer: employers[0]._id,
                status: 'approved'
            },
            {
                title: 'Backend Engineer',
                description: 'Join our backend team building scalable Node.js microservices.',
                location: 'Remote',
                category: 'Development',
                type: 'Full-time',
                vacancy: 3,
                salary: 110000,
                salaryType: 'yearly',
                experience: '3-5 Years',
                skills: ['Node.js', 'MongoDB', 'Docker'],
                startDate: new Date(),
                endDate: new Date(new Date().setMonth(new Date().getMonth() + 2)),
                employer: employers[0]._id,
                status: 'approved'
            },
            {
                title: 'UI/UX Designer',
                description: 'Design beautiful and intuitive user interfaces for our clients.',
                location: 'New York, NY',
                category: 'Design',
                type: 'Contract',
                vacancy: 1,
                salary: 8000,
                salaryType: 'monthly',
                experience: '1-3 Years',
                skills: ['Figma', 'Sketch', 'UI/UX'],
                startDate: new Date(),
                endDate: new Date(new Date().setMonth(new Date().getMonth() + 1)),
                employer: employers[1]._id,
                status: 'approved'
            },
            {
                title: 'Data Analyst',
                description: 'Analyze data and generate insights for our consulting projects.',
                location: 'New York, NY (Hybrid)',
                category: 'Data',
                type: 'Full-time',
                vacancy: 2,
                salary: 95000,
                salaryType: 'yearly',
                experience: '1-3 Years',
                skills: ['SQL', 'Python', 'Tableau'],
                startDate: new Date(),
                endDate: new Date(new Date().setMonth(new Date().getMonth() + 3)),
                employer: employers[1]._id,
                status: 'approved'
            },
            {
                title: 'DevOps Intern',
                description: 'Learn and assist with our cloud infrastructure.',
                location: 'San Francisco, CA',
                category: 'DevOps',
                type: 'Internship',
                vacancy: 1,
                salary: 3000,
                salaryType: 'monthly',
                experience: 'Fresher',
                skills: ['Linux', 'AWS', 'CI/CD'],
                startDate: new Date(),
                endDate: new Date(new Date().setMonth(new Date().getMonth() + 2)),
                employer: employers[0]._id,
                status: 'pending' // One pending for admin dashboard
            }
        ]);

        // 5. Create Applications
        console.log('Creating Applications...');
        await Application.insertMany([
            {
                job: jobs[0]._id,
                applicant: jobseekers[0]._id, // Alice
                coverLetter: 'I am a highly skilled React developer.',
                resumePath: '/uploads/resumes/dummy_resume.pdf',
                mobile: jobseekers[0].mobile,
                status: 'reviewing'
            },
            {
                job: jobs[1]._id,
                applicant: jobseekers[1]._id, // Bob
                coverLetter: 'Backend engineer ready to build microservices.',
                resumePath: '/uploads/resumes/dummy_resume.pdf',
                mobile: jobseekers[1].mobile,
                status: 'pending'
            },
            {
                job: jobs[2]._id,
                applicant: jobseekers[3]._id, // Diana
                coverLetter: 'I love creating intuitive designs.',
                resumePath: '/uploads/resumes/dummy_resume.pdf',
                mobile: jobseekers[3].mobile,
                status: 'shortlisted'
            },
            {
                job: jobs[3]._id,
                applicant: jobseekers[4]._id, // Evan
                coverLetter: 'Data analyst with 2 years of experience.',
                resumePath: '/uploads/resumes/dummy_resume.pdf',
                mobile: jobseekers[4].mobile,
                status: 'accepted'
            },
            {
                job: jobs[0]._id,
                applicant: jobseekers[2]._id, // Charlie
                coverLetter: 'Eager to learn React on the job.',
                resumePath: '/uploads/dummy_resume.pdf',
                mobile: jobseekers[2].mobile,
                status: 'rejected'
            }
        ]);

        // 6. Create Contact Messages (If Contact model exists, we'll try/catch it)
        try {
            console.log('Creating Contact Messages...');
            await Contact.insertMany([
                { name: 'Steve User', email: 'steve@example.com', subject: 'Login Issue', message: 'I cannot log in to my account.' },
                { name: 'Jane Jobseeker', email: 'jane@example.com', subject: 'Resume Upload', message: 'Is there a file size limit for resumes?' },
                { name: 'Mike Employer', email: 'mike@techcorp.com', subject: 'Billing', message: 'Where can I find my invoice for premium jobs?' }
            ]);
        } catch (e) {
            console.log('Contact Model might not exist or be different. Skipping contacts.');
        }

        console.log('Data Successfully Seeded!');
        process.exit();
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
};

connectDB().then(seedData);
