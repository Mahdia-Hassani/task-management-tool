import {readData, writeData} from "../../utils/fileManager.js";
import {generateId} from "../../utils/idGenerator.js"; 
import {isNotEmpty , isValidDate } from "../../utils/validator.js";
import {getUserById} from "../users/userService.js";

const projectsFiles = "projects.json";
export function getAllProjects(){
    const projects = readData(projectsFiles);
    return projects;
}
export function getProjectById(id){
    const projects = getAllProjects();
    return projects.find(project => project.id === id);
}
export function createProject({name, description, startDate}){

    if(!isNotEmpty(name)){
        throw new Error("Project name cannot be empty");}
        
    if(!isNotEmpty(description)){
        throw new Error("Project description cannot be empty");
    }
    if(!isValidDate(startDate)){
        throw new Error("Invalid project start date");
    }
    const projects = getAllProjects();
    const projectId = generateId("PRJ", projects);
    const newProject = {
        id:projectId,
        name:name,
        description:description,
        startDate:startDate,
        members:[],
        isArchived:false,
    }
    projects.push(newProject);
    writeData(projectsFiles,projects)
    return newProject;
}
export function  addMemberToProject(projectId, userId){
    const projects = getAllProjects();
    const project = projects.find(project => project.id === projectId);
    if(!project){
        throw new Error("Project not found");
    }
    const user = getUserById(userId); 
    if(!user){
        throw new Error("User not found");
    }
    if(!project.members){
        project.members = [];
    }
    if(project.members.includes(userId)){
        throw new Error("User is already a member of the project");
    }
    project.members.push(userId);
    writeData(projectsFiles, projects);
    return project;  
} 
export function removeMemberFromProject(projectId, userId){
    const projects = getAllProjects();
    const project = projects.find(project => project.id === projectId); 
    if(!project){
        throw new Error("Project not found");
    }
    if(!project.members || !project.members.includes(userId)){
        throw new Error("User is not a member of the project");
    }
    project.members = project.members.filter(id => id !== userId);
    writeData(projectsFiles, projects);
    return project;
   
} 
export function updateProject(projectId, {name, description, startDate}){
    const projects = getAllProjects();
    const project = projects.find(project => project.id === projectId);
    if(!project){
        throw new Error("Project not found");
    }
    if(name !== undefined){
        if(!isNotEmpty(name)){
            throw new Error("Project name cannot be empty");
        }
        project.name = name;
    }
    if(description !== undefined){
        if(!isNotEmpty(description)){
            throw new Error("Project description cannot be empty");
        }
        project.description = description;
        
    }
    if(startDate !== undefined){
        if(!isValidDate(startDate)){
            throw new Error("Invalid project start date");
        }
        project.startDate = startDate;
    }
    writeData(projectsFiles, projects);
    return project;
} 
export function archiveProject(projectId){
    const projects = getAllProjects();
    const project = projects.find(project => project.id === projectId); 
    if(!project){
        throw new Error("Project not found");
    }if(project.isArchived){
        throw new Error("Project is already archived");
    }  
    project.isArchived = true;
    writeData(projectsFiles, projects);
    return project;
          }