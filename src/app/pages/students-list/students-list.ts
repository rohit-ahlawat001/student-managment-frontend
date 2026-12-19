// src/app/students-list.ts
// import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CommonModule,Location } from '@angular/common';
import { Component, ElementRef, inject, OnInit, signal, ViewChild, ChangeDetectorRef } from '@angular/core';
// import { log } from 'console';.
import { ActivatedRoute, NavigationEnd, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-students-list',
  standalone: true,
  imports: [CommonModule,FormsModule], 
  templateUrl: './students-list.html',
  styleUrl: './students-list.scss',
})
export class StudentsList implements OnInit {
  students:any;
  // 1. Inject the HttpClient
  private http = inject(HttpClient);
  private cdr = inject(ChangeDetectorRef);
  successMessage: any;
  showDeleteModal: boolean = false;
  selectedStudentId: number | null = null;
  selectedStudentName:any
  showFilterModal: boolean = false;
  filterSemester = 0;
  filterName = '';
  filterCourse = '';
  filterId = 0;
    constructor(
    private router: Router,
    private activateRoute: ActivatedRoute,
  ) {}

  ngOnInit() {
    this.getContactInfo();
  }

  getContactInfo() {
    let url = `http://127.0.0.1:8000/students_list`;
    
    this.http.get<any[]>(url).subscribe({
      next: (data) => {
        this.students = data;
        // console.log(this.students, 'this.students');
        this.cdr.detectChanges();
        
      },
      error: (error) => {
        console.error("There was an error!", error);
      }
    });
  }
  detialsRedirecction(id: any){
   this.router.navigate(['/student-details'], { queryParams: { id: id }});
  }

  deleteStudent(id: number) {
    let url = `http://127.0.0.1:8000/students_delete/${id}`;
    this.http.delete<any>(url).subscribe({
      next: (data) => {
        this.successMessage = typeof data === 'string' ? data : (data?.message || 'Student deleted successfully!');
        this.getContactInfo(); // Refresh your listing table

        // Hide success banner automatically after 4 seconds
        setTimeout(() => {
          this.successMessage = '';
        },1000);
      },
      error: (error) => {
        console.error("There was an error!", error);
      }
    });
  }

openDeleteModal(data: any) {
    this.selectedStudentId = data.id;
    this.selectedStudentName = data.name;
    this.showDeleteModal = true;
  }
// Close confirmation modal
  closeDeleteModal() {
    this.showDeleteModal = false;
    this.selectedStudentId = null;
  }
  confirmDelete() {
    if (this.selectedStudentId !== null) {
      this.deleteStudent(this.selectedStudentId);
      this.closeDeleteModal();
    }
  }
  filterStudents(){
  console.log('Filter button clicked');
   this.showFilterModal = true;
  }
  applyFilter(){
    console.log('Filter values:', {
      student_id: this.filterId,
      name: this.filterName,
      course: this.filterCourse,
      semester: this.filterSemester,
    });
    // Call the API endpoint to filter students
    let url = `http://127.0.0.1:8000/student_filter`;
    this.http.get<any[]>(url, {
      params: {
        student_id: this.filterId,
        name: this.filterName,
        course: this.filterCourse,
        semester: this.filterSemester
      }
    }).subscribe({
      next: (data) => {
        this.students = data;
      },
      error: (error) => {
        console.error("There was an error!", error);
      }
    });
  }
  clearFilter(){
    console.log("clear filter working");
    this.filterSemester = 0;
    this.filterName = '';
    this.filterCourse = '';
    this.filterId = 0;
    this.showFilterModal = false;
    this.getContactInfo();
  }
}
