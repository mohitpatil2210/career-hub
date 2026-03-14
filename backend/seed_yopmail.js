const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// Load env vars
require('dotenv').config();

// Load Models
const User = require('./models/User');
const Company = require('./models/Company');
const Job = require('./models/Job');
const Application = require('./models/Application');

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/jobfinder', {
            useNewUrlParser: true,
            useUnifiedTopology: true
        });
        console.log('MongoDB Connected...');
    } catch (err) {
        console.error(err.message);
        process.exit(1);
    }
};

const seedYopmailData = async () => {
    try {
        const salt = await bcrypt.genSalt(10);
        const password = await bcrypt.hash('password123', salt);

        console.log('Creating Yopmail Test Employer and Jobseeker...');

        // 1. Create Employer
        const employerData = {
            name: 'Yopmail Employer',
            email: 'test_employer@yopmail.com',
            password,
            role: 'employer',
            verified: true,
            mobile: '1112223333'
        };

        let employer = await User.findOne({ email: employerData.email });
        if (!employer) {
            employer = await User.create(employerData);
            console.log('Created Employer:', employer.email);
        } else {
            console.log('Employer already exists:', employer.email);
        }

        // 2. Create Jobseeker
        const jobseekerData = {
            name: 'Yopmail Jobseeker',
            email: 'test_jobseeker@yopmail.com',
            password,
            role: 'jobseeker',
            verified: true,
            mobile: '4445556666',
            skills: ['Testing', 'Quality Assurance', 'Email Verification']
        };

        let jobseeker = await User.findOne({ email: jobseekerData.email });
        if (!jobseeker) {
            jobseeker = await User.create(jobseekerData);
            console.log('Created Jobseeker:', jobseeker.email);
        } else {
            console.log('Jobseeker already exists:', jobseeker.email);
        }

        // 3. Create Company for Employer
        const companyData = {
            name: 'Yopmail Test Corp',
            industry: 'Testing Services',
            location: 'Test City, TS',
            about: 'A company dedicated to testing email functionality via Yopmail.',
            owner: employer._id,
            status: 'approved'
        };

        let company = await Company.findOne({ owner: employer._id });
        if (!company) {
            company = await Company.create(companyData);
            console.log('Created Company:', company.name);
        } else {
            console.log('Company already exists:', company.name);
        }

        // 4. Create Jobs for Company/Employer
        const jobData = [
            {
                title: 'QA Tester (Email Systems)',
                description: 'We need someone to rigorously test our email dispatch and receipt systems.',
                location: 'Remote',
                category: 'Quality Assurance',
                type: 'Full-time',
                vacancy: 1,
                salary: 80000,
                salaryType: 'yearly',
                experience: '1-3 Years',
                skills: ['Testing', 'QA', 'Bug Reporting'],
                startDate: new Date(),
                endDate: new Date(new Date().setMonth(new Date().getMonth() + 3)),
                employer: employer._id,
                status: 'approved'
            },
            {
                title: 'Automation Engineer',
                description: 'Write scripts to automate the testing of our candidate communication pipelines.',
                location: 'Remote',
                category: 'Engineering',
                type: 'Contract',
                vacancy: 2,
                salary: 6000,
                salaryType: 'monthly',
                experience: '3-5 Years',
                skills: ['Selenium', 'Cypress', 'JavaScript'],
                startDate: new Date(),
                endDate: new Date(new Date().setMonth(new Date().getMonth() + 2)),
                employer: employer._id,
                status: 'approved'
            }
        ];

        let jobs = await Job.find({ employer: employer._id });
        if (jobs.length === 0) {
            jobs = await Job.insertMany(jobData);
            console.log(`Created ${jobs.length} Jobs for the Employer.`);
        } else {
            console.log(`Employer already has ${jobs.length} Jobs.`);
        }

        // 5. Create Application from Jobseeker to Job with a mock resume
        const applicationData = {
            job: jobs[0]._id, // Apply to the first job
            applicant: jobseeker._id,
            coverLetter: 'Hello! I am applying to test the email notification functionality. My resume is attached.',
            resumePath: '/uploads/resumes/yopmail_test_resume.pdf',
            mobile: jobseeker.mobile,
            status: 'reviewing'
        };

        let application = await Application.findOne({ applicant: jobseeker._id, job: jobs[0]._id });
        if (!application) {
            application = await Application.create(applicationData);
            console.log('Created Application for the Jobseeker.');
        } else {
            console.log('Application already exists.');
        }

        console.log('Yopmail Seeding Completed Successfully!');
        process.exit();
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
};

connectDB().then(seedYopmailData);
